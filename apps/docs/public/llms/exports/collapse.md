# Collapse 折叠面板（`solid-craft/collapse`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

键盘与 ARIA 由 Kobalte Accordion 承担，多开与手风琴两档；展开态落 data-scui-expanded 恒输出两态，禁用项标题按钮原生 disabled。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/collapse/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/collapse/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/collapse/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/collapse/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/collapse';
```

## API

### CollapseItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 面板键，受控值以它为准。 | 是 |
| `title` | `JSX.Element` | — | 面板头标题。 | 是 |
| `content` | `JSX.Element` | — | 面板正文。 | 否 |
| `extra` | `JSX.Element` | — | 面板头右侧的附加内容（徽标、开关等）；注意不能是按钮，会与标题按钮嵌套。 | 否 |
| `disabled` | `boolean` | — | 该面板禁用（标题按钮原生 disabled，不进键盘 roving）。 | 否 |

### CollapseProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'onChange' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `readonly CollapseItem[]` | — | 面板列表。 | 是 |
| `value` | `readonly string[]` | — | 受控展开的键集合；传入即受控（非受控时用 `defaultValue`）。 集合本身的顺序不影响渲染顺序，渲染顺序恒按 `items`。 | 否 |
| `defaultValue` | `readonly string[]` | `[]` | 非受控初值。 | 否 |
| `onChange` | `(keys: string[]) => void` | — | 展开集合变化时触发（受控时只通知、不改内部状态）。 | 否 |
| `accordion` | `boolean` | `false` | 手风琴模式：同时只允许展开一个面板（展开新面板会收起旧的）。 | 否 |
| `bordered` | `boolean` | `true` | 外边框；为真时输出存在即真的 `data-scui-bordered`。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/collapse/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Collapse` 的公共类型（T5-12）。
 *
 * 折叠面板的键盘与 ARIA（`button` + `aria-expanded` + `aria-controls` +
 * `region` 关联、↑↓/Home/End 在面板头之间移动）全部由 Kobalte Accordion 输出，
 * 组件层只负责受控值优先级、外观与 `data-*`。
 *
 * 展开态复用 Tree 的 `data-scui-expanded`（`'true' | 'false'`，恒输出），
 * 与原生 `aria-expanded` 双通道；禁用复用 `data-scui-disabled`。
 */
import type { JSX } from 'solid-js';

/** 一个可折叠面板。 */
export interface CollapseItem {
  /** 面板键，受控值以它为准。 */
  key: string;
  /** 面板头标题。 */
  title: JSX.Element;
  /** 面板正文。 */
  content?: JSX.Element;
  /** 面板头右侧的附加内容（徽标、开关等）；注意不能是按钮，会与标题按钮嵌套。 */
  extra?: JSX.Element;
  /** 该面板禁用（标题按钮原生 disabled，不进键盘 roving）。 */
  disabled?: boolean;
}

/** `<Collapse>` 入参。 */
export interface CollapseProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 面板列表。 */
  items: readonly CollapseItem[];
  /**
   * 受控展开的键集合；传入即受控（非受控时用 `defaultValue`）。
   * 集合本身的顺序不影响渲染顺序，渲染顺序恒按 `items`。
   */
  value?: readonly string[];
  /**
   * 非受控初值。
   * @default []
   */
  defaultValue?: readonly string[];
  /** 展开集合变化时触发（受控时只通知、不改内部状态）。 */
  onChange?: (keys: string[]) => void;
  /**
   * 手风琴模式：同时只允许展开一个面板（展开新面板会收起旧的）。
   * @default false
   */
  accordion?: boolean;
  /**
   * 外边框；为真时输出存在即真的 `data-scui-bordered`。
   * @default true
   */
  bordered?: boolean;
}
```

## 相关 Demo（完整源码见链接页）

- [手风琴、附加区与禁用](../demos/collapse-accordion.md)：accordion 为真时同时只展开一个面板；extra 放计数或状态标记（不能是按钮，会与标题按钮嵌套）；禁用面板的标题按钮原生 disabled。（源文件 `packages/core/src/components/collapse/demos/accordion.tsx`）
- [多开与默认展开](../demos/collapse-basic.md)：默认允许同时展开多个面板；标题是原生 button，aria-expanded 与 data-scui-expanded 双通道，面板头之间可用方向键移动。（源文件 `packages/core/src/components/collapse/demos/basic.tsx`）
- [受控展开](../demos/collapse-controlled.md)：传入 value 即受控：组件只发 onChange、不自己改状态，DOM 跟随调用方回灌的新值。（源文件 `packages/core/src/components/collapse/demos/controlled.tsx`）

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
