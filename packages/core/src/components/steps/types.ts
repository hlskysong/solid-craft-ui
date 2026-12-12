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
