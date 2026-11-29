/**
 * Zod / Valibot schema 校验适配器（T5-05）。
 *
 * 两条适配都收敛到 `FormResolver`（值快照 → 字段名 → 文案），核心**不静态 import**
 * Zod / Valibot，也不引用它们的类型：这里只按两家共有的 `safeParse` 结果结构做鸭子
 * 判断。好处是可选 peer 不进核心 bundle、公共 .d.ts 零第三方引用；调用方装哪家、
 * 用哪家，换库不改核心。
 *
 * 字段路径按 `path.join('.')` 拼成扁平名，与 `Form.Item name` / `Form.List` 的
 * `members.row-0.name` 命名对齐；数组下标也是路径段，因此嵌套数组字段同样命中。
 */
import type { FormResolver, FormValues } from './types';

/** safeParse 结果里的一条问题；两家都至少给 path 与 message。 */
interface SchemaIssue {
  // Zod 的路径是裸段；Valibot 是 `{ key }` 对象段，两者都要认。
  path?: readonly (string | number | { key?: string | number })[];
  message?: string;
}

/** 把任意 schema 结果收窄成问题列表；不引用 Zod / Valibot 的具体类型。 */
function issuesOf(outcome: unknown): readonly SchemaIssue[] {
  if (outcome === null || typeof outcome !== 'object') return [];
  const value = outcome as {
    success?: unknown;
    issues?: unknown;
    error?: { issues?: unknown };
  };
  if (value.success !== false) return [];
  const raw = Array.isArray(value.issues)
    ? value.issues
    : value.error && Array.isArray(value.error.issues)
      ? value.error.issues
      : [];
  return raw.filter((issue): issue is SchemaIssue => issue !== null && typeof issue === 'object');
}

/** 把 schema 返回的问题列表转成「字段名 → 文案」。同名字段保留第一条。 */
function issuesToErrors(outcome: unknown): Record<string, string> {
  const issues = issuesOf(outcome);
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const parts = (issue.path ?? [])
      .map((part) => (typeof part === 'object' && part !== null ? part.key : part))
      .filter(
        (part): part is string | number => typeof part === 'string' || typeof part === 'number',
      );
    const name = parts.join('.');
    if (name.length === 0) continue;
    if (errors[name] === undefined) errors[name] = issue.message ?? '校验未通过';
  }
  return errors;
}

/** Zod schema 的最小结构：safeParse 同步，safeParseAsync 异步。 */
interface ZodLike {
  safeParse(value: unknown): unknown;
  safeParseAsync?(value: unknown): Promise<unknown>;
}

/**
 * 把 Zod schema 接成 resolver。优先走 `safeParseAsync`（Zod 4 的 refinements /
 * transform 可能是异步的），没有则退回同步 `safeParse`。
 */
export function zodResolver(schema: ZodLike): FormResolver {
  return (values: FormValues) => {
    const parse = schema.safeParseAsync
      ? schema.safeParseAsync(values)
      : Promise.resolve(schema.safeParse(values));
    return parse.then(issuesToErrors);
  };
}

/**
 * 把 Valibot schema + 它的 safeParse 函数接成 resolver。
 * 泛型透传 schema 类型以兼容 valibot 的泛型签名；结果仍按未知结构收窄，
 * 核心不引用 valibot 的任何类型。
 */
export function valibotResolver<S>(
  schema: S,
  safeParse: (schema: S, value: unknown) => unknown,
): FormResolver {
  return (values: FormValues) => {
    const result = safeParse(schema, values);
    return Promise.resolve(result).then(issuesToErrors);
  };
}
