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
