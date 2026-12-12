# Breadcrumb 面包屑（`solid-craft/breadcrumb`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

层级路径与装饰性分隔符；末项标记当前页，中间项的下拉复用锚定浮层原语，组件层零重复实现。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/breadcrumb/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/breadcrumb/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/breadcrumb/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/breadcrumb/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/breadcrumb';
```

## API

### BreadcrumbMenuItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一键，作为回调参数。 | 是 |
| `label` | `string` | — | 展示文案。 | 是 |
| `onSelect` | `(key: string) => void` | — | 选中该项时回调。 @default undefined | 否 |

### BreadcrumbItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一键；缺省时按索引兜底，供定位与测试锚点使用。 @default undefined | 否 |
| `label` | `string` | — | 展示文案，同时作为可访问名称。 | 是 |
| `href` | `string` | — | 原生链接地址；给了就渲染成 `<a>`，否则渲染成 `<span>`。 @default undefined | 否 |
| `menu` | `BreadcrumbMenuItem[]` | — | 下拉菜单项；非空即该项显示为可展开的下拉触发器。 @default undefined | 否 |

### BreadcrumbProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` | — | 面包屑项，按层级从左到右。 | 是 |
| `separator` | `string` | — | 分隔符文案；对读屏隐藏，纯装饰。 @default '/' | 否 |
| `placement` | `'bottom-start' \| 'bottom-end' \| 'top-start' \| 'top-end'` | — | 分隔符浮层方向。 @default 'bottom-start' | 否 |
| `arrow` | `boolean` | — | 是否渲染箭头。 @default false | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |
| `style` | `string \| JSX.CSSProperties` | — | 行内样式。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/breadcrumb/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Breadcrumb` 的对外类型（T5-10，导航三件套之一）。
 *
 * 约束：
 * - **分隔符与下拉分离**：`separator` 是纯装饰（对读屏隐藏），下拉项是带 `menu` 的面包屑项；
 * - **下拉复用浮层原语**：组件层不写 Portal / 定位 / ESC / 焦点归还；
 * - **不依赖路由**：项只带 `label` 与可选 `href`，渲染成原生 `<a>` 或 `<span>`，组件不 import 路由库；
 * - **SSR-safe**：服务端输出完整层级骨架与触发器，浮层内容只在客户端 Portal 挂载。
 */
import type { JSX } from 'solid-js';

/** 下拉菜单中的一个可选项。 */
export interface BreadcrumbMenuItem {
  /** 唯一键，作为回调参数。 */
  key: string;
  /** 展示文案。 */
  label: string;
  /** 选中该项时回调。 @default undefined */
  onSelect?: (key: string) => void;
}

/** 一个面包屑项。 */
export interface BreadcrumbItem {
  /** 唯一键；缺省时按索引兜底，供定位与测试锚点使用。 @default undefined */
  key?: string;
  /** 展示文案，同时作为可访问名称。 */
  label: string;
  /** 原生链接地址；给了就渲染成 `<a>`，否则渲染成 `<span>`。 @default undefined */
  href?: string;
  /** 下拉菜单项；非空即该项显示为可展开的下拉触发器。 @default undefined */
  menu?: BreadcrumbMenuItem[];
}

export interface BreadcrumbProps {
  /** 面包屑项，按层级从左到右。 */
  items: BreadcrumbItem[];
  /** 分隔符文案；对读屏隐藏，纯装饰。 @default '/' */
  separator?: string;
  /** 分隔符浮层方向。 @default 'bottom-start' */
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** 是否渲染箭头。 @default false */
  arrow?: boolean;
  /** 可访问名称。 @default '面包屑' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [基础层级](../demos/breadcrumb-basic.md)：基础层级：链接项与末项按序排列，末项标记当前页，分隔符对读屏隐藏。（源文件 `packages/core/src/components/breadcrumb/demos/basic.tsx`）
- [下拉切换](../demos/breadcrumb-dropdown.md)：下拉切换：中间项点击展开同级选项，选中后回写文案与当前层级。（源文件 `packages/core/src/components/breadcrumb/demos/dropdown.tsx`）
- [自定义分隔符](../demos/breadcrumb-separator.md)：自定义分隔符：分隔符只做装饰，可换成箭头或斜线，不影响层级语义。（源文件 `packages/core/src/components/breadcrumb/demos/separator.tsx`）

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
