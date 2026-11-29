/**
 * T2-08 表单状态引擎。
 *
 * 沿用 S-06 实证的关键结论（`spikes/s06-form/validation.ts`）：**每个字段一个独立
 * createSignal，外加一个独立 error signal**。`Form.Item` 只订阅自己那两个 signal，
 * 改一个字段不会让其它字段的 effect 重跑 —— 这是 `api-draft/Form.md §3` 的响应式契约，
 * 也是 T2-08 单测里 effect 计数用例要钉住的东西。不要用单个 store 对象信号替代。
 *
 * 本文件同时承载 `useForm()`：它只用 `createSignal`（不需要 owner），因此既能在组件内
 * 调用，也能在 setup 之外的普通函数里创建实例，不会出现 computations outside root 警告。
 */
import { createSignal, type Accessor } from 'solid-js';

import type { FormInstance, FormResolver, FormRule, FormValidateResult, FormValues } from './types';
import { runRules } from './validate';

/** 一个已注册字段的内部句柄。值 / 错误 / 规则全部是 getter。 */
export interface FieldEntry {
  readonly name: string;
  readonly value: Accessor<unknown>;
  readonly setValue: (next: unknown) => void;
  readonly error: Accessor<string | undefined>;
  readonly setError: (next: string | undefined) => void;
  readonly rules: () => readonly FormRule[];
}

/** 引擎比公共实例多六个内部能力：字段注册 / 遍历 / 清理 / 变更计数 / 列表顺序。 */
export interface FormEngine extends FormInstance<FormValues> {
  register(name: string, rules: () => readonly FormRule[]): FieldEntry;
  entries(): readonly FieldEntry[];
  /** 删除字段（preserve=false 的卸载路径）；已注册但已卸载的字段不再进快照与校验。 */
  removeFields(names: readonly string[]): void;
  /** 任意字段写值计数；`shouldUpdate` 据此订阅「任意变化」，不触碰字段级独立信号。 */
  version: Accessor<number>;
  /** Form.List 登记「数组字段名 → 稳定 key 顺序」，快照据此把对象段组装成数组。 */
  setListOrder(name: string, keys: readonly string[]): void;
  removeList(name: string): void;
  /** 动态字段（Form.List 新增行）的初值补丁；register 与 resetFields 都会读到。 */
  setFieldInitial(name: string, value: unknown): void;
  clearFieldInitials(names: readonly string[]): void;
  /** 读取表单初值（含补丁）；Form.List 据此决定初始行数。 */
  getInitial(name: string): unknown;
  /** 设置 schema 校验器（T5-05）；`<Form resolver>` 在每个渲染期同步一次。 */
  setResolver(resolver: FormResolver | undefined): void;
}

/**
 * 把扁平点路径快照组装成嵌套结构（T5-04）：`members.0.name` → `members: [{ name }]`。
 * 纯点路径段是数字时落成数组，否则落成对象；无点字段原样保留，兼容 T2-08 既有契约。
 */
function nestValues(flat: FormValues): FormValues {
  const root: FormValues = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    if (parts.length === 1) {
      root[key] = value;
      continue;
    }
    let cursor: Record<string, unknown> = root;
    for (let index = 0; index < parts.length - 1; index += 1) {
      const part = parts[index]!;
      const nextIsIndex = /^\d+$/.test(parts[index + 1]!);
      const existing = cursor[part];
      if (existing === undefined || existing === null || typeof existing !== 'object') {
        cursor[part] = nextIsIndex ? [] : {};
      }
      cursor = cursor[part] as Record<string, unknown>;
    }
    cursor[parts.at(-1)!] = value;
  }
  return root;
}

/**
 * 创建表单引擎。
 *
 * @param getInitialValues 初值 getter；字段注册与 `resetFields` 时各读一次，
 *   因此 `<Form initialValues>` 即使来自 Solid 信号也能保持最新，而不需要重建实例。
 */
export function createFormEngine(getInitialValues: () => FormValues): FormEngine {
  const fields = new Map<string, FieldEntry>();
  const listOrders = new Map<string, readonly string[]>();
  const initialPatches = new Map<string, unknown>();
  const initialOf = (name: string): unknown =>
    initialPatches.has(name) ? initialPatches.get(name) : getInitialValues()[name];
  const [version, bumpVersion] = createSignal(0);
  // T5-05：schema 校验器与异步校验状态。resolver 用可变引用而非 signal，
  // 避免 Form 每次渲染写 signal 触发字段 effect；validateFields 读取时取最新值。
  let resolver: FormResolver | undefined;
  const [pending, writePending] = createSignal(false);
  let validationSeq = 0;

  const register = (name: string, rules: () => readonly FormRule[]): FieldEntry => {
    const existing = fields.get(name);
    if (existing) return existing;

    const [value, writeValue] = createSignal<unknown>(initialOf(name));
    const [error, writeError] = createSignal<string | undefined>();
    const entry: FieldEntry = {
      name,
      value,
      // createSignal 的 setter 把函数当作 updater；字段值是任意 unknown，
      // 统一用函数形式写入，避免值本身是函数时被吞掉（T2-05 踩过的同一个坑）。
      setValue: (next) => {
        writeValue(() => next);
        bumpVersion((count) => count + 1);
      },
      error,
      setError: (next) => writeError(() => next),
      rules,
    };
    fields.set(name, entry);
    return entry;
  };

  const removeFields = (names: readonly string[]): void => {
    for (const name of names) fields.delete(name);
    if (names.length > 0) bumpVersion((count) => count + 1);
  };

  const entries = (): readonly FieldEntry[] => [...fields.values()];
  const selected = (names?: readonly string[]): readonly FieldEntry[] =>
    names
      ? names
          .map((name) => fields.get(name))
          .filter((entry): entry is FieldEntry => entry !== undefined)
      : entries();

  const snapshot = (): FormValues => {
    // 校验仍按扁平字段名（规则、errors 的 key 与 Form.Item name 一一对应），
    // 只有对外快照组装嵌套结构，避免动到 T2-08 既有的校验 / 错误滚动契约。
    const flat = Object.fromEntries(entries().map((entry) => [entry.name, entry.value()]));
    const nested = nestValues(flat);
    // Form.List 段在 nestValues 里落成以稳定 key 为属性的对象，这里按登记顺序转成数组。
    for (const [name, keys] of listOrders) {
      const segment = nested[name];
      if (segment !== null && typeof segment === 'object' && !Array.isArray(segment)) {
        nested[name] = keys.map((key) => (segment as Record<string, unknown>)[key]);
      } else if (segment === undefined) {
        nested[name] = [];
      }
    }
    return nested;
  };

  const setFieldValue = (name: string, value: unknown): void => {
    fields.get(name)?.setValue(value);
  };

  const resetFields = (names?: readonly string[]): void => {
    for (const entry of selected(names)) {
      entry.setValue(initialOf(entry.name));
      entry.setError(undefined);
    }
  };

  const validateFields = async (
    names?: readonly string[],
  ): Promise<FormValidateResult<FormValues>> => {
    // T5-05 新旧校验交错：每次校验领一个序号，只有最新一次有权写回字段错误。
    // 旧校验 resolve 时发现自己已过期，就把结果标 stale 返回，不碰字段状态。
    const seq = ++validationSeq;
    writePending(true);
    const targets = selected(names);
    const values = snapshot();

    try {
      const [outcomes, resolverErrors] = await Promise.all([
        Promise.all(
          targets.map(async (entry) => ({
            name: entry.name,
            message: await runRules(entry.rules(), entry.value(), values),
          })),
        ),
        resolver
          ? Promise.resolve(resolver(values))
          : Promise.resolve({} as Record<string, string>),
      ]);

      const errors: Record<string, string> = {};
      for (const { name, message } of outcomes) {
        if (message !== undefined) errors[name] = message;
      }
      // 同名字段 resolver 优先；未指定 names 时接受 resolver 对所有已注册字段的错误。
      const allowed = new Set(targets.map((entry) => entry.name));
      for (const [name, message] of Object.entries(resolverErrors ?? {})) {
        if (allowed.has(name)) errors[name] = message;
      }

      const stale = seq !== validationSeq;
      if (!stale) {
        for (const entry of targets) entry.setError(errors[entry.name]);
      }
      return {
        valid: Object.keys(errors).length === 0,
        values,
        errors,
        firstErrorName: targets.find((entry) => errors[entry.name] !== undefined)?.name,
        stale,
      };
    } finally {
      // 只有最新一次有权清 pending：若旧校验在先、新校验后发，旧校验的 finally
      // 不能把新校验仍在进行中的状态抹成 false。
      if (seq === validationSeq) writePending(false);
    }
  };

  return {
    register,
    entries,
    removeFields,
    version,
    setListOrder: (name, keys) => {
      listOrders.set(name, [...keys]);
      bumpVersion((count) => count + 1);
    },
    removeList: (name) => {
      listOrders.delete(name);
      bumpVersion((count) => count + 1);
    },
    setFieldInitial: (name, value) => {
      initialPatches.set(name, value);
    },
    clearFieldInitials: (names) => {
      for (const name of names) initialPatches.delete(name);
    },
    getInitial: initialOf,
    setResolver: (next) => {
      resolver = next;
    },
    pending,
    getFieldsValue: snapshot,
    getFieldValue: (name) => fields.get(name)?.value(),
    getFieldError: (name) => fields.get(name)?.error(),
    setFieldsValue: (patch) => {
      for (const [name, value] of Object.entries(patch ?? {})) setFieldValue(name, value);
    },
    setFieldValue,
    validateFields,
    resetFields,
  };
}

/**
 * 创建可在组件树外读写的表单实例（docs/04 §6.3 的 `const [form] = useForm()` 形态）。
 *
 * 返回单元素 tuple 是为了与 §6.3 的示例写法保持一致；运行时对象就是 `FormEngine`，
 * `<Form form>` 会接上字段注册能力。初值只在此处登记一次，后续由 `resetFields` 重读。
 */
export function useForm<V extends FormValues = FormValues>(
  initialValues?: Partial<V>,
): [FormInstance<V>] {
  const engine = createFormEngine(() => (initialValues ?? {}) as FormValues);
  return [engine as unknown as FormInstance<V>];
}
