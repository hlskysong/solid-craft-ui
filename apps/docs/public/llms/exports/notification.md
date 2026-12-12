# Notification 通知（`solid-craft/notification`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

单条通知支持语义、持续时间与操作区；队列与位置由全局反馈通道管理。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/notification/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/notification/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/notification/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/notification/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/notification';
```

## API

### NotificationProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `kind` | `NotificationKind` | — | 语义类型。 @default 'info' | 否 |
| `content` | `JSX.Element` | — | 主文案。 | 是 |
| `description` | `JSX.Element` | — | 副文案；缺席时不渲染。 | 否 |
| `action` | `JSX.Element` | — | 右侧操作区；缺席时不渲染空盒。 | 否 |
| `closable` | `boolean` | — | 是否显示关闭按钮。 @default true | 否 |
| `closeLabel` | `string` | — | 关闭按钮的无障碍文案。 @default '关闭通知' | 否 |
| `duration` | `number` | — | 自动关闭毫秒数；`0` 表示交由外部队列管理。 @default 0 | 否 |
| `onClose` | `() => void` | — | 关闭出口（自动到期、手动点击都会触发一次）。 | 否 |
| `class` | `string` | — | 根节点自定义类名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/notification/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Notification` 的公共类型（T5-11，docs/04 §2.4「位置、持续时间、操作」）。
 *
 * 这是通知条目的**视图**：位置和队列由 `App` 的 viewport 负责，持续时间既可由
 * 视图自己管（独立使用时传 `duration`），也可交给队列（viewport 传 0）。
 * 不与 `components/app` 的静态 API 形成第二套队列。
 */
import type { JSX } from 'solid-js';

export type NotificationKind = 'info' | 'success' | 'warning' | 'error';

export interface NotificationProps {
  /** 语义类型。 @default 'info' */
  kind?: NotificationKind;
  /** 主文案。 */
  content: JSX.Element;
  /** 副文案；缺席时不渲染。 */
  description?: JSX.Element;
  /** 右侧操作区；缺席时不渲染空盒。 */
  action?: JSX.Element;
  /** 是否显示关闭按钮。 @default true */
  closable?: boolean;
  /** 关闭按钮的无障碍文案。 @default '关闭通知' */
  closeLabel?: string;
  /** 自动关闭毫秒数；`0` 表示交由外部队列管理。 @default 0 */
  duration?: number;
  /** 关闭出口（自动到期、手动点击都会触发一次）。 */
  onClose?: () => void;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到根节点。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [操作区](../demos/notification-action.md)：通知可带操作按钮，关闭按钮的无障碍文案可以替换。（源文件 `packages/core/src/components/notification/demos/action.tsx`）
- [四种语义](../demos/notification-basic.md)：信息、成功、警告与错误各有独立图形，语义不只靠颜色表达。（源文件 `packages/core/src/components/notification/demos/basic.tsx`）
- [持续时间](../demos/notification-duration.md)：传正数到期自动关闭，零表示常驻；卸载时定时器会被清理。（源文件 `packages/core/src/components/notification/demos/duration.tsx`）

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
