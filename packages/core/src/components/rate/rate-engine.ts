/**
 * 星级引擎（T5-08）。
 *
 * 受控值 > 内部信号；点击、清除与键盘全部走 `write` 一处，统一完成夹范围、
 * 半星取整与「再次点击已选值归零」。只读 / 禁用在引擎层拦截，视图不另建状态。
 */
import { createEffect, createSignal } from 'solid-js';

import { resolveValue } from '../../utils/resolve-value';
import { clamp } from '../input/number-math';
import type { RateProps } from './types';

export type RateEngineOptions = Pick<
  RateProps,
  | 'value'
  | 'defaultValue'
  | 'count'
  | 'allowHalf'
  | 'clearable'
  | 'disabled'
  | 'readOnly'
  | 'onChange'
>;

export interface RateEngine {
  value(): number;
  count(): number;
  /** 第 `index` 颗星（从 0 起）的填充比例 0~1。 */
  fill(index: number): number;
  /** 写入任意数值。 */
  write(raw: number): void;
  /** 点第 `star` 颗星，`half` 表示取左半边。 */
  pick(star: number, half: boolean): void;
  /** 按半星 / 整星档位步进。 */
  nudge(direction: 1 | -1): void;
}

export function useRateEngine(options: () => RateEngineOptions): RateEngine {
  const count = (): number => {
    const value = options().count ?? 5;
    return Number.isFinite(value) && value > 0 ? Math.trunc(value) : 5;
  };
  const halfStep = (): number => (options().allowHalf ? 0.5 : 1);

  const normalize = (raw: number | undefined): number => {
    const value = Number.isFinite(raw) ? raw! : 0;
    const snapped = Math.round(value / halfStep()) * halfStep();
    return clamp(snapped, 0, count());
  };

  const initial = normalize(resolveValue(options().value) ?? options().defaultValue ?? 0);
  const [inner, setInner] = createSignal(initial);

  createEffect(() => {
    const controlled = resolveValue(options().value);
    if (controlled === undefined) return;
    setInner(normalize(controlled));
  });

  const value = (): number => {
    const controlled = resolveValue(options().value);
    return controlled === undefined ? inner() : normalize(controlled);
  };

  const locked = (): boolean => Boolean(options().disabled || options().readOnly);

  const write = (raw: number): void => {
    if (locked()) return;
    const next = normalize(raw);
    if (next === value()) return;
    setInner(next);
    options().onChange?.(next);
  };

  return {
    value,
    count,
    fill: (index) => clamp(value() - index, 0, 1),
    write,
    pick: (star, half) => {
      const next = star - (half && options().allowHalf ? 0.5 : 0);
      write(options().clearable && next === value() ? 0 : next);
    },
    nudge: (direction) => write(value() + direction * halfStep()),
  };
}
