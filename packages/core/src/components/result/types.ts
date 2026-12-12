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
