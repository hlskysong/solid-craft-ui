/**
 * `Form.List`（T5-04）：数组字段容器。
 *
 * 设计要点：字段名用**稳定 key**（`members.row-0.title`）而不是数组下标。删除 / 重排时
 * 只改内部的 key 顺序，字段值跟着 key 走，不会像下标命名那样整片错位（同 T3-06 的
 * `<For>` 重建教训）。对外快照由引擎按登记顺序把对象段组装成真数组。
 *
 * `preserve` 语义：remove 时一定清掉字段注册（否则校验仍挂在已删行上）；
 * `preserve=false` 时连初值补丁一起清，`resetFields()` 不再复活该行。
 *
 * SSR：首帧只输出 `initialValue` 行，增删重排都是交互期事件；不访问 window / document。
 */
import { createSignal, splitProps, type JSX } from 'solid-js';

import { useFormContext } from './form-context';
import type { FormListField, FormListOps, FormListProps } from './types';

const LIST_PROPS = ['name', 'initialValue', 'preserve', 'children'] as const;

export function FormList(props: FormListProps): JSX.Element {
  const [local] = splitProps(props, LIST_PROPS);
  const engine = useFormContext().engine;

  let sequence = 0;
  const makeKey = (): string => `row-${sequence++}`;
  const fieldPrefix = (key: string): string => `${local.name}.${key}`;

  // Solid 的 createSignal 初值参数是「值」而非惰性函数，所以先算好再传。
  // 行数优先取 initialValue，其次从表单实例（useForm / <Form initialValues>）读同名数组。
  const fromForm = engine.getInitial(local.name);
  const initialRows =
    local.initialValue ?? (Array.isArray(fromForm) ? (fromForm as Record<string, unknown>[]) : []);
  const initialKeys: string[] = [];
  for (const row of initialRows) {
    const key = makeKey();
    for (const [sub, value] of Object.entries(row)) {
      engine.setFieldInitial(`${fieldPrefix(key)}.${sub}`, value);
    }
    initialKeys.push(key);
  }
  const [keys, setKeys] = createSignal<string[]>(initialKeys);
  engine.setListOrder(local.name, initialKeys);

  const syncOrder = (): void => engine.setListOrder(local.name, keys());

  // <For> 按引用 diff：同一 key 必须返回同一个对象，否则每次 fields() 都让整片行重建。
  // index 用 getter 读 keys()，重排后各行仍拿得到自己的新序号，DOM 却跟着 key 走。
  const fieldCache = new Map<string, FormListField>();
  const fields = (): readonly FormListField[] =>
    keys().map((key) => {
      const cached = fieldCache.get(key);
      if (cached) return cached;
      const field: FormListField = {
        key,
        get index() {
          return keys().indexOf(key);
        },
        name: fieldPrefix(key),
      };
      fieldCache.set(key, field);
      return field;
    });

  const ops: FormListOps = {
    add: (initial = {}) => {
      const key = makeKey();
      for (const [sub, value] of Object.entries(initial)) {
        engine.setFieldInitial(`${fieldPrefix(key)}.${sub}`, value);
      }
      setKeys((current) => [...current, key]);
      syncOrder();
    },
    remove: (index) => {
      const target = keys()[index];
      if (target === undefined) return;
      const prefix = fieldPrefix(target);
      const names = engine
        .entries()
        .map((entry) => entry.name)
        .filter((name) => name === prefix || name.startsWith(`${prefix}.`));
      engine.removeFields(names);
      if (local.preserve === false) engine.clearFieldInitials(names);
      // 稳定 key 顺序里去掉该行；值跟着 key 走，其它行不会错位。
      setKeys((current) => current.filter((item) => item !== target));
      syncOrder();
    },
    move: (from, to) => {
      const current = keys();
      if (from === to || from < 0 || to < 0 || from >= current.length || to >= current.length) {
        return;
      }
      const next = [...current];
      const [moved] = next.splice(from, 1);
      if (moved === undefined) return;
      next.splice(to, 0, moved);
      setKeys(next);
      syncOrder();
    },
  };

  // children 是 render prop：用 <For each={fields()}> 时字段壳按 key diff，
  // 行数据与 DOM 一起移动，不需要手动移值。
  return (
    <div data-scui-role="form-list" data-scui-list-name={local.name}>
      {local.children(fields, ops)}
    </div>
  );
}
