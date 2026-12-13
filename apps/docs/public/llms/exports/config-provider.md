# ConfigProvider 全局配置（`solid-craft/config-provider`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

locale / 主题 / 密度 / 书写方向 / z-index 基准 / Portal 容器的单一注入点；themeTarget 可把主题写到包裹元素或根节点，system 主题只在客户端跟随系统偏好。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/config-provider/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/config-provider/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/config-provider/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/config-provider/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/config-provider';
```

## API

### ConfigProviderProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `locale` | `MaybeAccessor<string>` | `'zh-CN'` | 语言标识。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `theme` | `MaybeAccessor<ThemeName>` | `'light'` | 主题；`system` 仅在客户端跟随系统偏好。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `density` | `MaybeAccessor<Density>` | `'default'` | 界面密度。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `direction` | `MaybeAccessor<Direction>` | `'ltr'` | 文字与布局方向。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `zIndexBase` | `MaybeAccessor<number>` | `0` | 浮层 z-index 的基础值，组件通过 CSS 变量叠加偏移量。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `portalContainer` | `MaybeAccessor<HTMLElement \| undefined>` | `undefined` | 浮层挂载容器；未提供时懒加载为 `document.body`。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `themeTarget` | `MaybeAccessor<'global' \| 'local'>` | `'local'` | 主题作用目标；`local` 写到包裹元素，`global` 写到 `document.documentElement`。 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。 | 否 |
| `class` | `string` | `undefined` | 包裹元素的自定义类名。 | 否 |
| `children` | `JSX.Element` | `undefined` | 子树内容。 | 否 |

### UIConfig

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `locale` | `Accessor<string>` | — | 当前语言标识。 | 是 |
| `theme` | `Accessor<ThemeName>` | — | 当前主题；`system` 已在客户端解析为 `light` / `dark`，服务端一律为 `light`。 | 是 |
| `density` | `Accessor<Density>` | — | 当前界面密度。 | 是 |
| `direction` | `Accessor<Direction>` | — | 当前文字与布局方向。 | 是 |
| `zIndexBase` | `Accessor<number>` | — | 当前浮层 z-index 基础值。 | 是 |
| `portalContainer` | `Accessor<HTMLElement \| undefined>` | — | 当前浮层挂载容器；调用时才解析默认值。 | 是 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/config-provider/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
import type { Accessor, JSX } from 'solid-js';
import type { MaybeAccessor } from '../utils/resolve-value';

/** 主题名称；`system` 会在客户端按系统偏好解析为 `light` / `dark`。 */
export type ThemeName = 'light' | 'dark' | 'system';

/** 界面密度。 */
export type Density = 'default' | 'compact';

/** 文字与布局方向。 */
export type Direction = 'ltr' | 'rtl';

export interface ConfigProviderProps {
  /**
   * 语言标识。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 'zh-CN'
   */
  locale?: MaybeAccessor<string>;
  /**
   * 主题；`system` 仅在客户端跟随系统偏好。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 'light'
   */
  theme?: MaybeAccessor<ThemeName>;
  /**
   * 界面密度。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 'default'
   */
  density?: MaybeAccessor<Density>;
  /**
   * 文字与布局方向。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 'ltr'
   */
  direction?: MaybeAccessor<Direction>;
  /**
   * 浮层 z-index 的基础值，组件通过 CSS 变量叠加偏移量。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 0
   */
  zIndexBase?: MaybeAccessor<number>;
  /**
   * 浮层挂载容器；未提供时懒加载为 `document.body`。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default undefined
   */
  portalContainer?: MaybeAccessor<HTMLElement | undefined>;
  /**
   * 主题作用目标；`local` 写到包裹元素，`global` 写到 `document.documentElement`。
   * 支持传值或 getter（`MaybeAccessor`；`T` 不得为函数类型，见 `resolveValue` 契约）。
   * @default 'local'
   */
  themeTarget?: MaybeAccessor<'global' | 'local'>;
  /**
   * 包裹元素的自定义类名。
   * @default undefined
   */
  class?: string;
  /**
   * 子树内容。
   * @default undefined
   */
  children?: JSX.Element;
}

export interface UIConfig {
  /** 当前语言标识。 */
  locale: Accessor<string>;
  /** 当前主题；`system` 已在客户端解析为 `light` / `dark`，服务端一律为 `light`。 */
  theme: Accessor<ThemeName>;
  /** 当前界面密度。 */
  density: Accessor<Density>;
  /** 当前文字与布局方向。 */
  direction: Accessor<Direction>;
  /** 当前浮层 z-index 基础值。 */
  zIndexBase: Accessor<number>;
  /** 当前浮层挂载容器；调用时才解析默认值。 */
  portalContainer: Accessor<HTMLElement | undefined>;
}
```

## 相关 Demo（完整源码见链接页）

- [基础用法](../demos/config-provider-basic.md)：包裹子树注入 locale 与 z-index 基准，子组件用 useConfig 读取。（源文件 `packages/core/src/components/config-provider/demos/basic.tsx`）
- [书写方向与 Portal](../demos/config-provider-direction.md)：direction 输出 data-scui-direction，portalContainer 可把浮层挂到指定容器。（源文件 `packages/core/src/components/config-provider/demos/direction.tsx`）
- [主题与密度](../demos/config-provider-theme.md)：theme / density 写到包裹元素的 data-theme 与 data-scui-density；system 仅在客户端跟随系统。（源文件 `packages/core/src/components/config-provider/demos/theme.tsx`）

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
