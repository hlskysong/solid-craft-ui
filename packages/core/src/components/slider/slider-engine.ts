/**
 * 选择范围控件引擎（T5-08）。
 *
 * 单一状态真源：受控值 > 内部信号；所有入口（指针 / 键盘 / 数值输入）都走 `write`，
 * 由它统一完成「夹范围 → 按步距取整 → 区间保序 → 发回调」。视图不自己算数值。
 *
 * 步距对齐以 `min` 为基准，避免 `min=5, step=2` 时出现 5 到 7 之外的 6。
 * 小数用 `number-math` 的整数刻度收尾，避免 `0.1 + 0.2` 的尾数写进 `aria-valuenow`。
 */
import { createEffect, createSignal } from 'solid-js';

import { resolveValue } from '../../utils/resolve-value';
import { clamp, resolvePrecision, roundTo } from '../input/number-math';
import type { SliderProps, SliderValue } from './types';

export type SliderEngineOptions = Pick<
  SliderProps,
  'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'range' | 'disabled' | 'onChange'
>;

export interface SliderEngine {
  /** 是否双端。 */
  range(): boolean;
  /** 当前有效值（单值时长度为 1）。 */
  values(): readonly number[];
  /** 值在横条上的比例 0~1。 */
  ratio(value: number): number;
  /** 写入原始数值并归一化。 */
  write(index: number, raw: number): void;
  /** 按比例写值（指针路径）。 */
  fromRatio(index: number, ratio: number): void;
  /** 按步距步进；`times` 用于 PageUp / PageDown。 */
  nudge(index: number, direction: 1 | -1, times?: number): void;
  /** 当前活动端点。 */
  activeIndex(): number;
  setActiveIndex(index: number): void;
}

export function useSliderEngine(options: () => SliderEngineOptions): SliderEngine {
  const min = (): number => options().min ?? 0;
  const max = (): number => Math.max(min(), options().max ?? 100);
  const step = (): number => {
    const value = options().step ?? 1;
    return Number.isFinite(value) && value > 0 ? value : 1;
  };
  const precision = (): number => resolvePrecision(undefined, step());
  const range = (): boolean =>
    options().range === true ||
    Array.isArray(resolveValue(options().value)) ||
    Array.isArray(options().defaultValue);

  const snap = (raw: number): number => {
    const base = min();
    const aligned = base + Math.round((raw - base) / step()) * step();
    return roundTo(clamp(aligned, min(), max()), precision());
  };

  const normalize = (source: SliderValue | undefined): number[] => {
    const raw = source === undefined ? (range() ? [min(), max()] : min()) : source;
    const [first, second] = Array.isArray(raw) ? raw : [raw, max()];
    const a = snap(first !== undefined && Number.isFinite(first) ? first : min());
    if (!range()) return [a];
    const b = snap(second !== undefined && Number.isFinite(second) ? second : max());
    return a <= b ? [a, b] : [b, a];
  };

  const initial = normalize(
    resolveValue(options().value) ?? options().defaultValue ?? (range() ? [min(), max()] : min()),
  );
  const [inner, setInner] = createSignal<number[]>(initial);
  // 受控值变化时同步内部副本：只跟随外部真值，用户操作仍由 write 单点发回调。
  createEffect(() => {
    const controlled = resolveValue(options().value);
    if (controlled === undefined) return;
    setInner(normalize(controlled));
  });

  const values = (): readonly number[] => {
    const controlled = resolveValue(options().value);
    return controlled === undefined ? inner() : normalize(controlled);
  };

  const [activeIndex, setActiveIndex] = createSignal(0);

  const write = (index: number, raw: number): void => {
    if (options().disabled) return;
    const previous = values();
    const slot = Math.max(0, Math.min(previous.length - 1, index));
    const next = [...previous];
    next[slot] = snap(raw);

    if (range()) {
      const other = slot === 0 ? 1 : 0;
      next[slot] = slot === 0 ? Math.min(next[0]!, next[other]!) : Math.max(next[0]!, next[1]!);
    }

    if (next[slot] === previous[slot]) return;
    setInner(next);
    const current = options().onChange;
    if (!current) return;
    current(range() ? [next[0]!, next[1]!] : next[0]!);
  };

  const ratio = (value: number): number => {
    const span = max() - min();
    return span === 0 ? 0 : clamp((value - min()) / span, 0, 1);
  };

  return {
    range,
    values,
    ratio,
    write,
    fromRatio: (index, position) => write(index, min() + clamp(position, 0, 1) * (max() - min())),
    nudge: (index, direction, times = 1) =>
      write(index, values()[index]! + direction * step() * times),
    activeIndex,
    setActiveIndex,
  };
}
