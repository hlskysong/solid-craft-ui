# Flex 弹性布局（`solid-craft/flex`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

容器的主轴分布与交叉轴对齐各用独立属性表达：justify 管主轴、align 管交叉轴，间距复用 size 档位；wrap 与 inline 存在即真。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/flex/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/flex/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/flex/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/flex/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/flex';
```

## API

### FlexProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向；与 `Divider` / `Space` 共用 `data-scui-orientation` 值域。 | 否 |
| `justify` | `FlexJustify` | `'start'` | 主轴分布。 | 否 |
| `align` | `FlexAlign` | `'stretch'` | 交叉轴对齐。 | 否 |
| `wrap` | `boolean` | `false` | 主轴分布之外的行 / 列换行开关。 | 否 |
| `gap` | `FlexGap` | `'medium'` | 子项间距档位。 | 否 |
| `inline` | `boolean` | `false` | 用 `inline-flex` 而不是 `flex` 参与外部排版；存在即真。 | 否 |
| `class` | `string` | `undefined` | 自定义类名。 | 否 |
| `children` | `JSX.Element` | `undefined` | 子项内容。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/flex/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
import type { JSX } from 'solid-js';

/** 主轴分布；写入 DOM 属性 `data-scui-justify`。 */
export type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around';

/** 交叉轴对齐；写入 DOM 属性 `data-scui-align`。 */
export type FlexAlign = 'stretch' | 'start' | 'center' | 'end' | 'baseline';

/** 间距档位；复用既有 `data-scui-size` 与 spacing token。 */
export type FlexGap = 'small' | 'medium' | 'large';

export interface FlexProps {
  /**
   * 排列方向；与 `Divider` / `Space` 共用 `data-scui-orientation` 值域。
   * @default 'horizontal'
   */
  direction?: 'horizontal' | 'vertical';
  /**
   * 主轴分布。
   * @default 'start'
   */
  justify?: FlexJustify;
  /**
   * 交叉轴对齐。
   * @default 'stretch'
   */
  align?: FlexAlign;
  /**
   * 主轴分布之外的行 / 列换行开关。
   * @default false
   */
  wrap?: boolean;
  /**
   * 子项间距档位。
   * @default 'medium'
   */
  gap?: FlexGap;
  /**
   * 用 `inline-flex` 而不是 `flex` 参与外部排版；存在即真。
   * @default false
   */
  inline?: boolean;
  /**
   * 自定义类名。
   * @default undefined
   */
  class?: string;
  /**
   * 子项内容。
   * @default undefined
   */
  children?: JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [主轴与交叉轴](../demos/flex-align.md)：justify 决定主轴分布，align 决定交叉轴对齐，两者互不复用属性。（源文件 `packages/core/src/components/flex/demos/align.tsx`）
- [基础排列](../demos/flex-basic.md)：横纵两向与三档间距；默认 stretch 交叉轴对齐。（源文件 `packages/core/src/components/flex/demos/basic.tsx`）
- [换行与行内](../demos/flex-wrap.md)：wrap 只影响子项换行；inline 让容器按行内块参与外部排版。（源文件 `packages/core/src/components/flex/demos/wrap.tsx`）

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
