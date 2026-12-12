# Statistic 数值统计（`solid-craft/statistic`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

标题 / 前缀 / 数字 / 后缀四块按内容缺席；千分位与精度走 big.js 十进制通道，0.145 保留两位得到 0.15，不受二进制浮点影响。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/statistic/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/statistic/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/statistic/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/statistic/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/statistic';
```

## API

### StatisticProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'title' \| 'prefix' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `title` | `JSX.Element` | — | 指标名称（小字标题）。 | 否 |
| `value` | `number \| string` | — | 指标值。数字与数字串都接受（数字串按十进制文本精确解析，不经过二进制浮点）； 缺省或空串显示 `--`。 | 否 |
| `precision` | `number` | — | 小数位数，按四舍五入（ROUND_HALF_UP）截断；缺省保留原值的小数部分。 负数按 0 处理，非整数向下取整。 | 否 |
| `prefix` | `JSX.Element` | — | 前缀（单位符号、货币符号等）。 | 否 |
| `suffix` | `JSX.Element` | — | 后缀（单位、百分比等）。 | 否 |
| `formatter` | `(value: number \| string) => string` | — | 自定义格式化：给定时完全接管数字文本（不再走 big.js）， 前缀 / 后缀 / 标题仍由组件渲染。 | 否 |
| `groupSeparator` | `string` | `','` | 千分位分隔符。 | 否 |
| `decimalSeparator` | `string` | `'.'` | 小数点符号。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/statistic/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Statistic` 的公共类型（T5-12）。
 *
 * 数值格式化是**唯一需要十进制精确计算**的地方：千分位、精度四舍五入、
 * 负数与超大数都不能靠二进制浮点（`0.145.toFixed(2)` 会给出 `0.14`）。
 * 实现统一走 `format.ts` 里的 big.js 通道（Aming 用户级规则），
 * 组件层只做「用哪个分隔符 / 要不要自定义 formatter」的编排。
 */
import type { JSX } from 'solid-js';

/** `<Statistic>` 入参。原生属性照常透传到根节点。 */
export interface StatisticProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'title' | 'prefix'
> {
  /** 指标名称（小字标题）。 */
  title?: JSX.Element;
  /**
   * 指标值。数字与数字串都接受（数字串按十进制文本精确解析，不经过二进制浮点）；
   * 缺省或空串显示 `--`。
   */
  value?: number | string;
  /**
   * 小数位数，按四舍五入（ROUND_HALF_UP）截断；缺省保留原值的小数部分。
   * 负数按 0 处理，非整数向下取整。
   */
  precision?: number;
  /** 前缀（单位符号、货币符号等）。 */
  prefix?: JSX.Element;
  /** 后缀（单位、百分比等）。 */
  suffix?: JSX.Element;
  /**
   * 自定义格式化：给定时完全接管数字文本（不再走 big.js），
   * 前缀 / 后缀 / 标题仍由组件渲染。
   */
  formatter?: (value: number | string) => string;
  /**
   * 千分位分隔符。
   * @default ','
   */
  groupSeparator?: string;
  /**
   * 小数点符号。
   * @default '.'
   */
  decimalSeparator?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [标题、前缀与后缀](../demos/statistic-basic.md)：四块按内容缺席：标题、前缀、数字、后缀。千分位与精度都走 big.js 十进制通道，不受二进制浮点影响。（源文件 `packages/core/src/components/statistic/demos/basic.tsx`）
- [自定义格式化与空值](../demos/statistic-format.md)：formatter 给定时完全接管数字文本（只保留前后缀与标题）；没有值时显示两个短横，而不是用 0 冒充「没有数据」。（源文件 `packages/core/src/components/statistic/demos/format.tsx`）
- [精度与千分位](../demos/statistic-precision.md)：0.145 保留两位是 0.15 而不是 0.14（二进制浮点会给出 0.14）；分隔符可换，数字串按十进制文本精确解析。（源文件 `packages/core/src/components/statistic/demos/precision.tsx`）

## 相关规范

> 规范摘录：`docs/02-架构设计.md` → ### 6.1 命名与 Props


```tsx
export interface ButtonProps
  extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'solid' | 'outline' | 'dashed' | 'text' | 'link';
  /** 语义色，默认 primary（v0.3 / Q16 已定） */
  color?: 'primary' | 'neutral' | 'success' | 'warning' | 'danger';
  size?: 'small' | 'medium' | 'large';
  block?: boolean;
  loading?: boolean;
  icon?: JSX.Element;
  iconPosition?: 'start' | 'end';
  shape?: 'default' | 'round' | 'circle';
  htmlType?: 'button' | 'submit' | 'reset';
}
```

约定：

- 尺寸统一 `small | medium | large`（24 / 32 / 40 px），与 TDesign/AntD 习惯一致。
- 变体统一 `variant` + `color`；表单状态统一 `status: 'error' | 'warning' | 'success'`。
- 继承原生属性；`class` / `style` 合并而不是覆盖。
- `ref` 支持 `HTMLElement` 或回调；不额外发明 `forwardRef`。
- 布尔 prop 用肯定语义：`disabled`、`loading`、`block`、`clearable`、`searchable`。
- 不使用 `isXxx` 前缀；不使用 `onXxxChange` 之外的自定义事件名。
