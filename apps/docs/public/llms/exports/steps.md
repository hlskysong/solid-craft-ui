# Steps 流程条（`solid-craft/steps`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

线型 / 内联两档与水平 / 垂直方向；前序完成、当前态、后续等待由当前步单点推导，点击可回写索引。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/steps/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/steps/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/steps/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/steps/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/steps';
```

## API

### StepItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一键；缺省时按索引兜底。 @default undefined | 否 |
| `title` | `string` | — | 标题。 | 是 |
| `description` | `string` | — | 描述文案；按内容缺席不渲染空块。 @default undefined | 否 |

### StepsProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `StepItem[]` | — | 流程项。 | 是 |
| `current` | `number` | — | 当前步索引（从 0 起）。 @default 0 | 否 |
| `status` | `Exclude<StepStatus, 'wait' \| 'finish'>` | — | 当前节点状态。 @default 'process' | 否 |
| `variant` | `StepsVariant` | — | 视觉变体。 @default 'line' | 否 |
| `direction` | `'horizontal' \| 'vertical'` | — | 排列方向。 @default 'horizontal' | 否 |
| `onChange` | `(index: number) => void` | — | 点击流程回调；传了才渲染可聚焦按钮。 @default undefined | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |
| `style` | `string \| JSX.CSSProperties` | — | 行内样式。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/steps/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Steps` 的对外类型（T5-10，导航三件套之一）。
 *
 * 约束：
 * - **状态由当前步推导**：`current` 之前的节点恒为 `finish`、之后恒为 `wait`，
 *   当前节点取 `status`（默认 `process`），视图层不自行拼装每段状态；
 * - **线型 / 内联两档**：`variant='line'` 是带连接线的经典流程条，`variant='inline'`
 *   是紧凑内联排版；`direction` 控制水平 / 垂直；
 * - **点击可选**：传 `onChange` 才渲染可聚焦按钮，否则是纯展示；
 * - **SSR-safe**：服务端输出完整流程树与推导状态，无 `window` 读取。
 */
import type { JSX } from 'solid-js';

/** 流程节点状态；当前步之前为 `finish`、之后为 `wait`。 */
export type StepStatus = 'wait' | 'process' | 'finish' | 'error';

/** 流程条的视觉变体。 @default 'line' */
export type StepsVariant = 'line' | 'inline';

/** 一个流程节点。 */
export interface StepItem {
  /** 唯一键；缺省时按索引兜底。 @default undefined */
  key?: string;
  /** 标题。 */
  title: string;
  /** 描述文案；按内容缺席不渲染空块。 @default undefined */
  description?: string;
}

export interface StepsProps {
  /** 流程项。 */
  items: StepItem[];
  /** 当前步索引（从 0 起）。 @default 0 */
  current?: number;
  /** 当前节点状态。 @default 'process' */
  status?: Exclude<StepStatus, 'wait' | 'finish'>;
  /** 视觉变体。 @default 'line' */
  variant?: StepsVariant;
  /** 排列方向。 @default 'horizontal' */
  direction?: 'horizontal' | 'vertical';
  /** 点击流程回调；传了才渲染可聚焦按钮。 @default undefined */
  onChange?: (index: number) => void;
  /** 可访问名称。 @default '流程条' */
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

- [线型流程](../demos/steps-basic.md)：线型流程：前序完成、当前进行、后序等待，节点状态由当前步单点推导。（源文件 `packages/core/src/components/steps/demos/basic.tsx`）
- [可点击与错误态](../demos/steps-clickable.md)：可点击与错误态：点击节点切换当前步，当前节点可标记为失败并高亮。（源文件 `packages/core/src/components/steps/demos/clickable.tsx`）
- [内联与垂直](../demos/steps-inline.md)：内联与垂直：紧凑内联排版省去描述与连接线，垂直方向逐行展示流程。（源文件 `packages/core/src/components/steps/demos/inline.tsx`）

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
