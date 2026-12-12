# Dropdown 下拉菜单（`solid-craft/dropdown`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

菜单项、分割线与禁用态；浮层、定位与焦点全部由锚定原语承担。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/dropdown/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/dropdown/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/dropdown/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/dropdown/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/dropdown';
```

## API

### DropdownItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一标识，选中时原样回传给 `onSelect`。 | 是 |
| `label` | `JSX.Element` | — | 展示文案。 | 是 |
| `disabled` | `boolean` | — | 禁用项不可选中，也不参与键盘可达。 | 否 |
| `divided` | `boolean` | — | 该项之前插入一条分割线；首项显式为真时也不渲染。 | 否 |

### DropdownProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `DropdownItem[]` | — | 菜单项；分割线用 `divided` 表达，不混进普通项。 | 是 |
| `children` | `JSX.Element` | — | 触发元素；原语会把它包成按钮语义。 | 否 |
| `placement` | `PrimitiveAnchorPlacement` | — | 锚定方向。 @default 'bottom-start' | 否 |
| `open` | `boolean` | — | 受控打开状态。 | 否 |
| `defaultOpen` | `boolean` | — | 非受控初始状态。 | 否 |
| `onOpenChange` | `(open: boolean) => void` | — | 打开状态变化出口。 | 否 |
| `onSelect` | `(key: string) => void` | — | 选中回写；回调后统一关闭浮层。 | 否 |
| `arrow` | `boolean` | — | 是否渲染箭头。 @default true | 否 |
| `disabled` | `boolean` | — | 是否禁用触发。 @default false | 否 |
| `class` | `string` | — | 根节点自定义类名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/dropdown/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Dropdown` 的公共类型（T5-11，docs/04 §2.4「菜单、触发方式、分割线」）。
 *
 * 浮层完全交给 `primitives/anchored`：Portal / 定位 / ESC / outside dismiss /
 * 关闭后焦点归还触发元素都由 Kobalte 承担，本组件只管菜单项与选中回写。
 */
import type { JSX } from 'solid-js';
import type { PrimitiveAnchorPlacement } from '../../primitives';

export interface DropdownItem {
  /** 唯一标识，选中时原样回传给 `onSelect`。 */
  key: string;
  /** 展示文案。 */
  label: JSX.Element;
  /** 禁用项不可选中，也不参与键盘可达。 */
  disabled?: boolean;
  /** 该项之前插入一条分割线；首项显式为真时也不渲染。 */
  divided?: boolean;
}

export interface DropdownProps {
  /** 菜单项；分割线用 `divided` 表达，不混进普通项。 */
  items: DropdownItem[];
  /** 触发元素；原语会把它包成按钮语义。 */
  children?: JSX.Element;
  /** 锚定方向。 @default 'bottom-start' */
  placement?: PrimitiveAnchorPlacement;
  /** 受控打开状态。 */
  open?: boolean;
  /** 非受控初始状态。 */
  defaultOpen?: boolean;
  /** 打开状态变化出口。 */
  onOpenChange?: (open: boolean) => void;
  /** 选中回写；回调后统一关闭浮层。 */
  onSelect?: (key: string) => void;
  /** 是否渲染箭头。 @default true */
  arrow?: boolean;
  /** 是否禁用触发。 @default false */
  disabled?: boolean;
  /** 菜单的无障碍名称。 */
  'aria-label'?: string;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到触发器。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [基础菜单](../demos/dropdown-basic.md)：点击触发器展开菜单，选中回写当前项并关闭浮层。（源文件 `packages/core/src/components/dropdown/demos/basic.tsx`）
- [分割线与禁用项](../demos/dropdown-divider.md)：分割线按项声明，禁用项保留结构但不参与选中。（源文件 `packages/core/src/components/dropdown/demos/divider.tsx`）
- [锚定方向与箭头](../demos/dropdown-placement.md)：方向交给浮层原语，箭头可关闭；组件层不重复实现定位。（源文件 `packages/core/src/components/dropdown/demos/placement.tsx`）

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
