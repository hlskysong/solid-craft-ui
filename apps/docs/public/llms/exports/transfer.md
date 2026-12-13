# Transfer 穿梭框（`solid-craft/transfer`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

两栏由「全量数据 + 已选集合」派生：勾选只是临时状态，按按钮才写值，输出顺序跟随数据源；支持面板搜索、全选半选与禁用项。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/transfer/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/transfer/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/transfer/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/transfer/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/transfer';
```

## API

### TransferItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一标识，也是 `value` 里存的元素。 | 是 |
| `title` | `string` | — | 展示文案，同时作为复选框的可访问名称。 | 是 |
| `description` | `string` | — | 附加说明，放在标题下方的次要文本。 @default undefined | 否 |
| `disabled` | `boolean` | — | 该项不可勾选、不可穿梭。 @default false | 否 |

### TransferProps

继承：`Omit<   JSX.HTMLAttributes<HTMLFieldSetElement>,   'value' \| 'defaultValue' \| 'onChange' \| 'children' \| 'disabled' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `data` | `readonly TransferItem[]` | — | 全量数据；左右两栏都由它派生。 @default [] | 否 |
| `value` | `MaybeAccessor<readonly string[]>` | — | 受控的已选 key 数组。 @default undefined（非受控） | 否 |
| `defaultValue` | `readonly string[]` | — | 非受控初始已选 key。 @default [] | 否 |
| `onChange` | `TransferChangeHandler` | — | 值变更回调。 @default undefined | 否 |
| `titles` | `readonly [string, string]` | — | 左右两栏标题。 @default ['待选', '已选'] | 否 |
| `searchable` | `boolean` | — | 面板内提供搜索框。 @default false | 否 |
| `showSelectAll` | `boolean` | — | 面板头部提供全选复选框。 @default true | 否 |
| `disabled` | `boolean` | — | 整体禁用：原生 `fieldset[disabled]` 让所有子控件一并失效。 @default false | 否 |
| `size` | `TransferSize` | — | 尺寸，恒输出 `data-scui-size`。 @default 'medium' | 否 |
| `sourceEmptyText` | `string` | — | 左栏空态文案。 @default '暂无待选数据' | 否 |
| `targetEmptyText` | `string` | — | 右栏空态文案。 @default '暂无已选数据' | 否 |
| `searchPlaceholder` | `string` | — | 搜索框占位文案。 @default '搜索' | 否 |
| `searchLabel` | `string` | — | 搜索框无障碍名称。 @default 搜索 + 面板标题 | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/transfer/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Transfer` 的公共类型（T5-13）。
 *
 * 值语义：`value` 只装**右侧（已选）**的 key 数组，左侧 = `data` 里不在 `value`
 * 中的项。这样「全量数据」与「已选集合」各只有一个真源，不存在两份列表互相校准。
 *
 * 勾选（面板内的 checkbox）是**临时 UI 状态**，不进 `value`：
 * 用户先勾若干项，再按「移到右侧 / 移到左侧」才是一次真正的值变更。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 尺寸口径与全局一致：只有 small / medium / large。 */
export type TransferSize = 'small' | 'medium' | 'large';

/** 穿梭方向：`right` 表示「移到已选」，`left` 表示「移回待选」。 */
export type TransferDirection = 'right' | 'left';

/** 单条穿梭数据。 */
export interface TransferItem {
  /** 唯一标识，也是 `value` 里存的元素。 */
  key: string;
  /** 展示文案，同时作为复选框的可访问名称。 */
  title: string;
  /** 附加说明，放在标题下方的次要文本。 @default undefined */
  description?: string;
  /** 该项不可勾选、不可穿梭。 @default false */
  disabled?: boolean;
}

/** 值变更回调：新值、本次移动的 key、方向。 */
export type TransferChangeHandler = (
  next: readonly string[],
  moved: readonly string[],
  direction: TransferDirection,
) => void;

/**
 * `<Transfer>` 入参。
 *
 * 受控优先级：`<Form.Item>` 字段 > `value` > `defaultValue` / 内部信号。
 */
export interface TransferProps extends Omit<
  JSX.HTMLAttributes<HTMLFieldSetElement>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'disabled'
> {
  /** 全量数据；左右两栏都由它派生。 @default [] */
  data?: readonly TransferItem[];
  /** 受控的已选 key 数组。 @default undefined（非受控） */
  value?: MaybeAccessor<readonly string[]>;
  /** 非受控初始已选 key。 @default [] */
  defaultValue?: readonly string[];
  /** 值变更回调。 @default undefined */
  onChange?: TransferChangeHandler;
  /** 左右两栏标题。 @default ['待选', '已选'] */
  titles?: readonly [string, string];
  /** 面板内提供搜索框。 @default false */
  searchable?: boolean;
  /** 面板头部提供全选复选框。 @default true */
  showSelectAll?: boolean;
  /** 整体禁用：原生 `fieldset[disabled]` 让所有子控件一并失效。 @default false */
  disabled?: boolean;
  /** 尺寸，恒输出 `data-scui-size`。 @default 'medium' */
  size?: TransferSize;
  /** 左栏空态文案。 @default '暂无待选数据' */
  sourceEmptyText?: string;
  /** 右栏空态文案。 @default '暂无已选数据' */
  targetEmptyText?: string;
  /** 搜索框占位文案。 @default '搜索' */
  searchPlaceholder?: string;
  /** 搜索框无障碍名称。 @default 搜索 + 面板标题 */
  searchLabel?: string;
  /** 无障碍名称。 @default '穿梭框' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [基础用法](../demos/transfer-basic.md)：勾选待选项后按「移到右侧」；已选项可再移回左侧，输出按键顺序不影响结果顺序。（源文件 `packages/core/src/components/transfer/demos/basic.tsx`）
- [禁用项与整组禁用](../demos/transfer-disabled.md)：单条禁用项勾不上、也进不了全选；整组禁用让 fieldset 原生失效，按钮一并不可点。（源文件 `packages/core/src/components/transfer/demos/disabled.tsx`）
- [搜索与全选](../demos/transfer-search.md)：面板内搜索只影响可见项：被搜索藏起来的勾选不参与本次移动；全选复选框带半选态。（源文件 `packages/core/src/components/transfer/demos/search.tsx`）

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
