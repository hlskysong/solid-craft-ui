# Result 结果（`solid-craft/result`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

成功、失败与异常结果的预设文案和图形由组件提供，业务侧可单点覆盖。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/result/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/result/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/result/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/result/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/result';
```

## API

### ResultProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `status` | `ResultStatus` | — | 结果语义；预设文案与图形都由本组件提供，不另设独立组件计数。 @default 'info' | 否 |
| `title` | `JSX.Element` | — | 覆盖预设标题。 | 否 |
| `subtitle` | `JSX.Element` | — | 覆盖预设副标题。 | 否 |
| `icon` | `JSX.Element \| null` | — | 自定义图形；传 `null` 表示整块不渲染。 | 否 |
| `extra` | `JSX.Element` | — | 底部操作区；不传时整块缺席。 | 否 |
| `children` | `JSX.Element` | — | 补充说明，置于操作区之前。 | 否 |
| `class` | `string` | — | 根节点自定义类名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/result/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Result` 的公共类型（T5-11，docs/04 §2.4「成功/失败/403/404/500；预设由本组件提供」）。
 */
import type { JSX } from 'solid-js';

export type ResultStatus = 'success' | 'error' | 'warning' | 'info' | '403' | '404' | '500';

export interface ResultProps {
  /** 结果语义；预设文案与图形都由本组件提供，不另设独立组件计数。 @default 'info' */
  status?: ResultStatus;
  /** 覆盖预设标题。 */
  title?: JSX.Element;
  /** 覆盖预设副标题。 */
  subtitle?: JSX.Element;
  /** 自定义图形；传 `null` 表示整块不渲染。 */
  icon?: JSX.Element | null;
  /** 底部操作区；不传时整块缺席。 */
  extra?: JSX.Element;
  /** 补充说明，置于操作区之前。 */
  children?: JSX.Element;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到根节点。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [成功与失败](../demos/result-basic.md)：预设由组件提供，标题与副标题可在业务侧单点覆盖。（源文件 `packages/core/src/components/result/demos/basic.tsx`）
- [自定义内容与操作](../demos/result-custom.md)：图文与底部操作区都由插槽提供，预设文案可被覆盖。（源文件 `packages/core/src/components/result/demos/custom.tsx`）
- [异常状态](../demos/result-status.md)：403、404 与 500 的预设文案按语义给出，无需业务侧再写一份。（源文件 `packages/core/src/components/result/demos/status.tsx`）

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
