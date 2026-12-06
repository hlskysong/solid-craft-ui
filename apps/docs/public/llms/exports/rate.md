# Rate 星级（`solid-craft/rate`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

星级选择，支持半星、只读与清除；单个数值语义承载键盘与点击，星形用图形路径不占字符。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/rate/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/rate/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/rate/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/rate/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/rate';
```

## API

### RateProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `MaybeAccessor<number>` | `undefined` | 受控值；支持传值或 getter。传了 `value` 即为受控，内部只发回调不自行回弹。 | 否 |
| `defaultValue` | `number` | — | 非受控初始值。 @default 0 | 否 |
| `count` | `number` | — | 星数。 @default 5 | 否 |
| `allowHalf` | `boolean` | — | 允许半星；点击星的左半边取半档。 @default false | 否 |
| `clearable` | `boolean` | — | 再次点击已选值即清除为 0，并显示清除按钮。 @default false | 否 |
| `readOnly` | `boolean` | — | 只读：展示当前值但不响应交互。 @default false | 否 |
| `disabled` | `boolean` | — | 禁用：不响应交互且焦点移出 Tab 顺序。 @default false | 否 |
| `onChange` | `RateChangeHandler` | — | 值变更回调。 @default undefined | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |
| `style` | `string \| JSX.CSSProperties` | — | 行内样式。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/rate/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 星级值变更回调。 */
export type RateChangeHandler = (value: number) => void;

export interface RateProps {
  /**
   * 受控值；支持传值或 getter。传了 `value` 即为受控，内部只发回调不自行回弹。
   * @default undefined
   */
  value?: MaybeAccessor<number>;
  /** 非受控初始值。 @default 0 */
  defaultValue?: number;
  /** 星数。 @default 5 */
  count?: number;
  /** 允许半星；点击星的左半边取半档。 @default false */
  allowHalf?: boolean;
  /** 再次点击已选值即清除为 0，并显示清除按钮。 @default false */
  clearable?: boolean;
  /** 只读：展示当前值但不响应交互。 @default false */
  readOnly?: boolean;
  /** 禁用：不响应交互且焦点移出 Tab 顺序。 @default false */
  disabled?: boolean;
  /** 值变更回调。 @default undefined */
  onChange?: RateChangeHandler;
  /** 可访问名称。 @default '星级' */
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

- [星级选择](../demos/rate-basic.md)：星级选择：点击星级或用方向键调整，当前值实时回显。（源文件 `packages/core/src/components/rate/demos/basic.tsx`）
- [受控与清除](../demos/rate-clear.md)：受控与清除：再次点击已选值可清除，受控值变化时面板同步回显。（源文件 `packages/core/src/components/rate/demos/clear.tsx`）
- [半星与只读](../demos/rate-half.md)：半星与只读：允许半星时按星的左半边取半档，只读态只展示不提交。（源文件 `packages/core/src/components/rate/demos/half.tsx`）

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
