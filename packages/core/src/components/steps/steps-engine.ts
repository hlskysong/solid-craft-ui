/**
 * 流程条状态推导（T5-10）。
 *
 * 单一状态真源：`current` 之前的节点恒为 `finish`，之后的恒为 `wait`，
 * 当前节点取 `status`（默认 `process`）。视图层只读 `statusAt(index)`，
 * 不自行拼装每段状态，避免多处口径漂移。
 */
import type { StepStatus } from './types';

export interface StepsEngineOptions {
  items: () => readonly { key?: string; title: string; description?: string }[];
  current: () => number;
  status: () => Exclude<StepStatus, 'wait' | 'finish'> | undefined;
}

export interface StepsEngine {
  /** 归一化后的当前步索引（越界收敛到合法区间）。 */
  current(): number;
  /** 指定索引的节点状态。 */
  statusAt(index: number): StepStatus;
  /** 当前节点是否带错误态。 */
  hasError(): boolean;
}

export function createStepsEngine(options: StepsEngineOptions): StepsEngine {
  const count = (): number => options.items().length;
  const current = (): number => {
    const total = count();
    if (total === 0) return 0;
    return Math.max(0, Math.min(total - 1, options.current() || 0));
  };

  const statusAt = (index: number): StepStatus => {
    const at = current();
    if (index < at) return 'finish';
    if (index > at) return 'wait';
    return options.status() ?? 'process';
  };

  return {
    current,
    statusAt,
    hasError: () => statusAt(current()) === 'error',
  };
}
