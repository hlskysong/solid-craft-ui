# AutoComplete 联想输入（`solid-craft/auto-complete`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

输入框文本就是值：键入即筛本地候选项，允许自由文本不被清空，onSearch 防抖后可用于远程检索；键盘与 ARIA 走原语。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/auto-complete/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/auto-complete/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/auto-complete/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/auto-complete/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/auto-complete';
```

## API

### AutoCompleteOption

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | 建议的唯一标识；也是选中后写回文本的备选（`label` 缺省时用）。 | 是 |
| `label` | `string` | — | 展示文案；缺省回落到 `value`。 @default undefined | 否 |
| `disabled` | `boolean` | — | 该项不可选；键盘会跳过。 @default false | 否 |

### AutoCompleteProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'onChange' \| 'onSelect' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `options` | `MaybeAccessor<readonly AutoCompleteOption[]>` | — | 候选项；值 / getter 均可。 @default [] | 否 |
| `value` | `MaybeAccessor<string>` | — | 受控文本；支持传值或 getter。 @default undefined（非受控） | 否 |
| `defaultValue` | `string` | — | 非受控初始文本，只在挂载时读取一次。 @default '' | 否 |
| `onChange` | `AutoCompleteChangeHandler` | — | 文本变更回调（每次键入）。 @default undefined | 否 |
| `onSelect` | `AutoCompleteSelectHandler` | — | 选中某条建议。 @default undefined | 否 |
| `onSearch` | `AutoCompleteSearchHandler` | — | 防抖后的检索回调；本地模式用于统计，远程模式用于取数。 @default undefined | 否 |
| `debounce` | `number` | `300` | 防抖窗口（毫秒）；置 0 关闭防抖。只作用于 `onSearch`，不影响 `onChange`。 | 否 |
| `filter` | `boolean` | `true` | 本地过滤开关。远程搜索时置 false，候选项完全以 `options` 为准。 | 否 |
| `disabled` | `boolean` | — | 禁用态：不响应键入与展开。 @default false | 否 |
| `placeholder` | `string` | — | 占位文案。 @default '' | 否 |
| `loading` | `boolean` | `false` | 加载态：候选项区下方给出「搜索中」提示，且 `aria-busy` 为真。 | 否 |
| `size` | `AutoCompleteSize` | — | 尺寸，恒输出 `data-scui-size`。 @default 'medium' | 否 |
| `status` | `AutoCompleteStatus` | — | 校验态；`error` 时输出 `data-scui-invalid="true"`。 @default 'default' | 否 |
| `allowClear` | `boolean` | — | 有文本时显示清除按钮。 @default false | 否 |
| `emptyText` | `string` | — | 无匹配文案。 @default '无匹配结果' | 否 |
| `loadingText` | `string` | — | 加载文案。 @default '搜索中' | 否 |
| `clearLabel` | `string` | — | 清除按钮的无障碍名称。 @default '清除' | 否 |
| `name` | `string` | — | 原生表单字段名，写在输入框上。 @default undefined | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/auto-complete/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `AutoComplete` 的公共类型（T5-13）。
 *
 * 与 `Select` 的分水岭：**输入框文本就是值**。`value` / `onChange` 走字符串，
 * 选项只提供建议；`onSelect` 是「点了某条建议」的附加通知，不改变值的形态。
 *
 * `onSearch` 是防抖后的检索回调（默认 300ms）：本地过滤时它只用来做统计，
 * 远程搜索时把它接到接口即可 —— 把 `filter` 置 false，让候选项完全由
 * `options` 决定（组件不再二次过滤）。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 尺寸口径与全局一致：只有 small / medium / large。 */
export type AutoCompleteSize = 'small' | 'medium' | 'large';

/** 校验态；与表单的 `FieldStatus` 同值域的子集。 */
export type AutoCompleteStatus = 'default' | 'error';

/** 联想候选项。`label` 缺省时用 `value` 显示。 */
export interface AutoCompleteOption {
  /** 建议的唯一标识；也是选中后写回文本的备选（`label` 缺省时用）。 */
  value: string;
  /** 展示文案；缺省回落到 `value`。 @default undefined */
  label?: string;
  /** 该项不可选；键盘会跳过。 @default false */
  disabled?: boolean;
}

/** 文本变更回调（每次键入都触发，不防抖）。 */
export type AutoCompleteChangeHandler = (text: string) => void;

/** 选中某条建议的回调。 */
export type AutoCompleteSelectHandler = (option: AutoCompleteOption) => void;

/** 防抖后的检索回调。 */
export type AutoCompleteSearchHandler = (keyword: string) => void;

/**
 * `<AutoComplete>` 入参。
 *
 * 受控优先级：`<Form.Item>` 字段 > `value` > `defaultValue` / 内部信号，
 * 与其它控件同一套值桥。
 */
export interface AutoCompleteProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange' | 'onSelect'
> {
  /** 候选项；值 / getter 均可。 @default [] */
  options?: MaybeAccessor<readonly AutoCompleteOption[]>;
  /** 受控文本；支持传值或 getter。 @default undefined（非受控） */
  value?: MaybeAccessor<string>;
  /** 非受控初始文本，只在挂载时读取一次。 @default '' */
  defaultValue?: string;
  /** 文本变更回调（每次键入）。 @default undefined */
  onChange?: AutoCompleteChangeHandler;
  /** 选中某条建议。 @default undefined */
  onSelect?: AutoCompleteSelectHandler;
  /** 防抖后的检索回调；本地模式用于统计，远程模式用于取数。 @default undefined */
  onSearch?: AutoCompleteSearchHandler;
  /**
   * 防抖窗口（毫秒）；置 0 关闭防抖。只作用于 `onSearch`，不影响 `onChange`。
   * @default 300
   */
  debounce?: number;
  /**
   * 本地过滤开关。远程搜索时置 false，候选项完全以 `options` 为准。
   * @default true
   */
  filter?: boolean;
  /** 禁用态：不响应键入与展开。 @default false */
  disabled?: boolean;
  /** 占位文案。 @default '' */
  placeholder?: string;
  /**
   * 加载态：候选项区下方给出「搜索中」提示，且 `aria-busy` 为真。
   * @default false
   */
  loading?: boolean;
  /** 尺寸，恒输出 `data-scui-size`。 @default 'medium' */
  size?: AutoCompleteSize;
  /** 校验态；`error` 时输出 `data-scui-invalid="true"`。 @default 'default' */
  status?: AutoCompleteStatus;
  /** 有文本时显示清除按钮。 @default false */
  allowClear?: boolean;
  /** 无匹配文案。 @default '无匹配结果' */
  emptyText?: string;
  /** 加载文案。 @default '搜索中' */
  loadingText?: string;
  /** 清除按钮的无障碍名称。 @default '清除' */
  clearLabel?: string;
  /** 无障碍名称。 @default 占位文案或「联想输入」 */
  'aria-label'?: string;
  /** 原生表单字段名，写在输入框上。 @default undefined */
  name?: string;
  /** 附加类名。 @default undefined */
  class?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [基础用法](../demos/auto-complete-basic.md)：键入即筛本地候选项；↑ / ↓ 选择、Enter 确认、Esc 收起，未选中也保留已输入文本。（源文件 `packages/core/src/components/auto-complete/demos/basic.tsx`）
- [自由文本与清除](../demos/auto-complete-free.md)：onSelect 回显被选中的候选项、allowClear 一键清空、error 态与禁用态落到同一套状态属性上。（源文件 `packages/core/src/components/auto-complete/demos/free.tsx`）
- [远程检索与防抖](../demos/auto-complete-remote.md)：filter 置 false 后候选项完全由外部决定：onSearch 防抖 300ms 再「请求」一次，检索期间给出加载态。（源文件 `packages/core/src/components/auto-complete/demos/remote.tsx`）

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
