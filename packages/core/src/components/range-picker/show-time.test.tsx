/**
 * T5-09 RangePicker × showTime 组合边界单测。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RangePicker } from './RangePicker';

afterEach(cleanup);

const root = () => document.querySelector('[data-scui-role="range-picker"]') as HTMLElement;
const startInput = () =>
  document.querySelector('[data-scui-role="range-start-input"]') as HTMLInputElement;
const endInput = () =>
  document.querySelector('[data-scui-role="range-end-input"]') as HTMLInputElement;
const dayCell = (iso: string) =>
  document.querySelector(`button[data-scui-day="${iso}"]`) as HTMLElement;
const timeOption = (unit: string, index: number) =>
  document.querySelector(
    `[data-scui-time-unit="${unit}"] [data-scui-role="time-option"][data-scui-index="${index}"]`,
  ) as HTMLElement;

/** 空值控件的视图锚点是固定 1 月，先翻到 3 月再落点。 */
const openMarch = () => {
  fireEvent.click(startInput());
  fireEvent.click(document.querySelector('[data-scui-role="month-next"]') as HTMLElement);
  fireEvent.click(document.querySelector('[data-scui-role="month-next"]') as HTMLElement);
};

describe('RangePicker showTime 组合边界', () => {
  it('显示完整值，日期高亮按日期段命中带时间的端点', () => {
    render(() => (
      <RangePicker showTime value={['2026-03-10T09:30', '2026-03-12T18:45']} aria-label="范围" />
    ));
    expect(startInput().value).toBe('2026-03-10 09:30');
    expect(endInput().value).toBe('2026-03-12 18:45');

    fireEvent.click(startInput());
    expect(dayCell('2026-03-10').hasAttribute('data-scui-range-start')).toBe(true);
    expect(dayCell('2026-03-12').hasAttribute('data-scui-range-end')).toBe(true);
    expect(dayCell('2026-03-11').hasAttribute('data-scui-in-range')).toBe(true);
    expect(document.querySelector('[data-scui-role="time-panel"]')).toBeTruthy();
  });

  it('两点落定后对外发完整时间串，时间面板只服务当前端点', () => {
    const onChange = vi.fn();
    render(() => <RangePicker showTime onChange={onChange} aria-label="范围" />);
    openMarch();
    fireEvent.click(timeOption('hour', 14));
    fireEvent.click(timeOption('minute', 30));
    fireEvent.click(dayCell('2026-03-10'));
    fireEvent.click(dayCell('2026-03-12'));
    expect(onChange).toHaveBeenCalledWith(['2026-03-10T14:30', '2026-03-12T14:30']);
  });

  it('同一天终点时间早于起点时对齐起点，不静默交换日期', () => {
    const onChange = vi.fn();
    render(() => (
      <RangePicker
        showTime
        defaultValue={['2026-03-10T14:00', '2026-03-10T09:00']}
        onChange={onChange}
        aria-label="范围"
      />
    ));
    fireEvent.click(startInput());
    fireEvent.click(dayCell('2026-03-10'));
    fireEvent.click(endInput());
    fireEvent.click(dayCell('2026-03-10'));
    // 两端同一天、终点时间倒挂 → 对齐到起点时间，不交换日期。
    expect(onChange).toHaveBeenCalledWith(['2026-03-10T14:00', '2026-03-10T14:00']);
  });

  it('反向跨日点击仍按完整串交换，半截态不对外发值', () => {
    const onChange = vi.fn();
    render(() => <RangePicker showTime onChange={onChange} aria-label="范围" />);
    openMarch();
    fireEvent.click(dayCell('2026-03-20'));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(dayCell('2026-03-10'));
    expect(onChange).toHaveBeenCalledWith(['2026-03-10T00:00', '2026-03-20T00:00']);
  });

  it('手输带时间的值按完整串比较，倒挂回滚', () => {
    const onChange = vi.fn();
    render(() => (
      <RangePicker
        showTime
        defaultValue={['2026-03-10T09:30', '2026-03-12T18:45']}
        onChange={onChange}
        aria-label="范围"
      />
    ));
    fireEvent.input(startInput(), { target: { value: '2026-03-12T20:00' } });
    fireEvent.blur(startInput());
    expect(onChange).not.toHaveBeenCalled();
    expect(startInput().value).toBe('2026-03-10 09:30');
  });

  it('时区输入不改写两端公开值', () => {
    render(() => (
      <RangePicker
        showTime
        defaultValue={['2026-03-10T09:30', '2026-03-12T18:45']}
        timeZone="Asia/Shanghai"
        aria-label="范围"
      />
    ));
    expect(root().getAttribute('data-scui-timezone')).toBe('Asia/Shanghai');
    expect(startInput().value).toBe('2026-03-10 09:30');
    fireEvent.click(startInput());
    expect(document.querySelector('[data-scui-role="range-zone"]')?.textContent).toBe('UTC+08:00');
  });
});
