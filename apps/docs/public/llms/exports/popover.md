# Popover 气泡（`solid-craft/popover`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

标题、说明与正文分层的富内容气泡，浮层与关闭出口由锚定原语负责。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/popover/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/popover/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/popover/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/popover/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/popover';
```

## API

### PopoverProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `trigger` | `JSX.Element` | — | 触发器；原语负责包成按钮语义。 | 是 |
| `title` | `JSX.Element` | — | 标题，渲染进浮层标题并成为无障碍名称来源。 | 是 |
| `description` | `JSX.Element` | — | 描述，渲染进浮层描述并成为无障碍说明来源。 | 否 |
| `children` | `JSX.Element` | — | 富内容正文。 | 否 |
| `placement` | `PrimitiveAnchorPlacement` | — | 锚定方向。 @default 'top' | 否 |
| `open` | `boolean` | — | 受控打开状态。 | 否 |
| `defaultOpen` | `boolean` | — | 非受控初始状态。 | 否 |
| `onOpenChange` | `(open: boolean) => void` | — | 打开状态变化出口。 | 否 |
| `arrow` | `boolean` | — | 是否渲染箭头。 @default true | 否 |
| `disabled` | `boolean` | — | 是否禁用触发。 @default false | 否 |
| `class` | `string` | — | 根节点自定义类名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/popover/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Popover` 的公共类型（T5-11，docs/04 §2.4「富内容气泡」）。
 *
 * 与 `Popconfirm` 同为 `primitives/anchored` 的消费方：Popconfirm 是确认动作，
 * 本组件是任意富内容承载，两者都不在组件层实现 Portal / 焦点 / ESC。
 */
import type { JSX } from 'solid-js';
import type { PrimitiveAnchorPlacement } from '../../primitives';

export interface PopoverProps {
  /** 触发器；原语负责包成按钮语义。 */
  trigger: JSX.Element;
  /** 标题，渲染进浮层标题并成为无障碍名称来源。 */
  title: JSX.Element;
  /** 描述，渲染进浮层描述并成为无障碍说明来源。 */
  description?: JSX.Element;
  /** 富内容正文。 */
  children?: JSX.Element;
  /** 锚定方向。 @default 'top' */
  placement?: PrimitiveAnchorPlacement;
  /** 受控打开状态。 */
  open?: boolean;
  /** 非受控初始状态。 */
  defaultOpen?: boolean;
  /** 打开状态变化出口。 */
  onOpenChange?: (open: boolean) => void;
  /** 是否渲染箭头。 @default true */
  arrow?: boolean;
  /** 是否禁用触发。 @default false */
  disabled?: boolean;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到触发器。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [基础气泡](../demos/popover-basic.md)：标题、说明与富内容分层，浮层定位与焦点由原语承担。（源文件 `packages/core/src/components/popover/demos/basic.tsx`）
- [方向与箭头](../demos/popover-placement.md)：十二向锚定由原语处理，组件只声明方向并决定是否显示箭头。（源文件 `packages/core/src/components/popover/demos/placement.tsx`）
- [富内容与操作](../demos/popover-rich.md)：气泡里可以放按钮等交互节点，关闭出口仍只有原语一条。（源文件 `packages/core/src/components/popover/demos/rich.tsx`）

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
