# Avatar 头像（`solid-craft/avatar`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

图片 / 文字 / 图标三态共用一层根节点，加载失败时失败的 img 直接离开 DOM 并逐级回退；尺寸走 data-scui-size，形状走 data-scui-variant。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/avatar/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/avatar/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/avatar/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/avatar/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/avatar';
```

## API

### AvatarProps

继承：`Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'children'>`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `src` | `string` | — | 图片地址；为空或缺省时直接渲染回退内容。 | 否 |
| `alt` | `string` | — | 图片替代文本。空串表示装饰性图片（默认）， 头像若承载身份信息应显式传入（例如员工姓名）。 | 否 |
| `fallback` | `JSX.Element` | — | 图片加载失败 / `src` 缺省时显示的内容优先级： `fallback` → `children` → `icon` → `alt` 首字。 | 否 |
| `icon` | `JSX.Element` | — | 图标形态的回退内容（常用 `Icon`）。 | 否 |
| `size` | `AvatarSize` | `'medium'` | 尺寸，恒输出为 `data-scui-size`。 | 否 |
| `shape` | `AvatarShape` | `'circle'` | 形状，恒输出为 `data-scui-variant`。 | 否 |
| `onError` | `(event: Event) => void` | — | 图片加载失败时触发；组件内部同时切到回退内容（不可撤销，换 `src` 请换组件实例）。 | 否 |
| `children` | `JSX.Element` | — | 文字头像内容（通常是姓名首字或缩写）。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/avatar/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Avatar` 的公共类型（T5-12）。
 *
 * 尺寸走 `data-scui-size`（small / medium / large，与 Select / Table 同一套取值），
 * 形状走 `data-scui-variant`（circle / square）—— Skeleton 的 avatar 骨架与本组件
 * 共用同一形状词汇。图片加载失败**不新造状态属性**：失败的 `<img>` 直接不进 DOM，
 * 换成回退内容，结构本身就是状态。
 */
import type { JSX } from 'solid-js';

/** 头像尺寸，默认 `medium`；与 Button / Tag 的 24 / 32 / 40 三档对齐。 */
export type AvatarSize = 'small' | 'medium' | 'large';

/** 头像形状，默认 `circle`。 */
export type AvatarShape = 'circle' | 'square';

/** `<Avatar>` 入参。原生属性照常透传到根节点。 */
export interface AvatarProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 图片地址；为空或缺省时直接渲染回退内容。 */
  src?: string;
  /**
   * 图片替代文本。空串表示装饰性图片（默认），
   * 头像若承载身份信息应显式传入（例如员工姓名）。
   */
  alt?: string;
  /**
   * 图片加载失败 / `src` 缺省时显示的内容优先级：
   * `fallback` → `children` → `icon` → `alt` 首字。
   */
  fallback?: JSX.Element;
  /** 图标形态的回退内容（常用 `Icon`）。 */
  icon?: JSX.Element;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: AvatarSize;
  /**
   * 形状，恒输出为 `data-scui-variant`。
   * @default 'circle'
   */
  shape?: AvatarShape;
  /**
   * 图片加载失败时触发；组件内部同时切到回退内容（不可撤销，换 `src` 请换组件实例）。
   */
  onError?: (event: Event) => void;
  /** 文字头像内容（通常是姓名首字或缩写）。 */
  children?: JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [三档尺寸](../demos/avatar-basic.md)：尺寸走 data-scui-size（small 24 / medium 32 / large 40），与 Button / Tag 同一条尺寸刻度，混排时基线对齐。（源文件 `packages/core/src/components/avatar/demos/basic.tsx`）
- [加载失败回退](../demos/avatar-fallback.md)：图片加载失败后失败的 img 直接离开 DOM，按 fallback → children → icon → alt 首字回退；失败态不会自动重试，换图请换组件实例。（源文件 `packages/core/src/components/avatar/demos/fallback.tsx`）
- [形状与文字头像](../demos/avatar-shape.md)：形状走 data-scui-variant（circle / square）；没有图片时按 children → icon → alt 首字逐级回退，文字头像常用于人名缩写。（源文件 `packages/core/src/components/avatar/demos/shape.tsx`）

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
