# Menu 导航菜单（`solid-craft/menu`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

垂直 / 水平 / 内嵌三档与折叠态；子菜单就地铺平，方向键、Home / End 与 Enter / Space 键盘可达，不依赖路由。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/menu/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/menu/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/menu/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/menu/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/menu';
```

## API

### MenuItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | — | 唯一键；受控 `selectedKey` 与 `openKeys` 均以它定位，同一树内不得重复。 | 是 |
| `label` | `string` | — | 展示文案，同时作为可访问名称。 | 是 |
| `icon` | `JSX.Element` | — | 前置图标（装饰性，自动对读屏隐藏）。 @default undefined | 否 |
| `disabled` | `boolean` | — | 禁用：不可选中、不可展开、不参与键盘移动。 @default false | 否 |
| `children` | `MenuItem[]` | — | 子菜单项；空数组等同末端节点。 @default undefined | 否 |

### MenuProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `MenuItem[]` | — | 菜单项树。 | 是 |
| `mode` | `MenuMode` | — | 排列与展开模式。 @default 'vertical' | 否 |
| `collapsed` | `boolean` | — | 折叠态：隐藏文案与展开标记，仅留图标（图标缺省时留首字）。 @default false | 否 |
| `selectedKey` | `string` | — | 受控选中键；传了即由外部驱动。 @default undefined | 否 |
| `defaultSelectedKey` | `string` | — | 非受控初始选中键。 @default undefined | 否 |
| `openKeys` | `string[]` | — | 受控展开键集合。 @default undefined | 否 |
| `defaultOpenKeys` | `string[]` | — | 非受控初始展开键集合。 @default [] | 否 |
| `onSelect` | `(key: string) => void` | — | 选中项变化回调。 @default undefined | 否 |
| `onOpenChange` | `(keys: string[]) => void` | — | 展开集合变化回调。 @default undefined | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |
| `style` | `string \| JSX.CSSProperties` | — | 行内样式。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/menu/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Menu` 的对外类型（T5-10，导航三件套之一）。
 *
 * 约束：
 * - **不依赖路由**：菜单项只有 `key` 与展示信息，选中 / 展开都走回调，消费方自行把 key 映射到路由，
 *   组件不 import 任何路由库（docs/08 T5-10「不新增路由硬依赖」）。
 * - **单一状态真源**：展开 / 选中 / 键盘焦点收在 `createMenuEngine`。
 * - **SSR-safe**：服务端首帧输出完整菜单树与展开态，键盘焦点取首项，无 `window` 读取。
 */
import type { JSX } from 'solid-js';

/** 菜单排列与展开模式：垂直 / 水平 / 内嵌。 @default 'vertical' */
export type MenuMode = 'vertical' | 'horizontal' | 'inline';

/** 一个菜单项；`children` 非空即表现为可展开的子菜单。 */
export interface MenuItem {
  /** 唯一键；受控 `selectedKey` 与 `openKeys` 均以它定位，同一树内不得重复。 */
  key: string;
  /** 展示文案，同时作为可访问名称。 */
  label: string;
  /** 前置图标（装饰性，自动对读屏隐藏）。 @default undefined */
  icon?: JSX.Element;
  /** 禁用：不可选中、不可展开、不参与键盘移动。 @default false */
  disabled?: boolean;
  /** 子菜单项；空数组等同末端节点。 @default undefined */
  children?: MenuItem[];
}

export interface MenuProps {
  /** 菜单项树。 */
  items: MenuItem[];
  /** 排列与展开模式。 @default 'vertical' */
  mode?: MenuMode;
  /** 折叠态：隐藏文案与展开标记，仅留图标（图标缺省时留首字）。 @default false */
  collapsed?: boolean;
  /** 受控选中键；传了即由外部驱动。 @default undefined */
  selectedKey?: string;
  /** 非受控初始选中键。 @default undefined */
  defaultSelectedKey?: string;
  /** 受控展开键集合。 @default undefined */
  openKeys?: string[];
  /** 非受控初始展开键集合。 @default [] */
  defaultOpenKeys?: string[];
  /** 选中项变化回调。 @default undefined */
  onSelect?: (key: string) => void;
  /** 展开集合变化回调。 @default undefined */
  onOpenChange?: (keys: string[]) => void;
  /** 可访问名称。 @default '导航菜单' */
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

- [垂直与展开](../demos/menu-basic.md)：垂直与展开：点击父项铺平子菜单，选中项高亮并同步无障碍当前态。（源文件 `packages/core/src/components/menu/demos/basic.tsx`）
- [水平与折叠](../demos/menu-collapsed.md)：水平与折叠：水平排列走左右键导航，折叠态收窄文案仅留首字。（源文件 `packages/core/src/components/menu/demos/collapsed.tsx`）
- [内嵌与默认展开](../demos/menu-inline.md)：内嵌与默认展开：子项就地铺平到菜单树，初始展开的键由外部给定。（源文件 `packages/core/src/components/menu/demos/inline.tsx`）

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
