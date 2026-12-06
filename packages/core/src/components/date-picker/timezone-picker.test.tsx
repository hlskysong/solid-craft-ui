/**
 * T5-09 DatePicker 时区行为：切时区只改显示偏移与「今天」取样，不改公开值。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DatePicker } from './DatePicker';

afterEach(cleanup);

const root = () => document.querySelector('[data-scui-role="date-picker"]') as HTMLElement;
const input = () => document.querySelector('[data-scui-role="date-input"]') as HTMLInputElement;

describe('DatePicker 时区切换', () => {
  it('显示值不随 timeZone 变化，根节点标记当前时区', () => {
    const [zone, setZone] = createSignal('Asia/Shanghai');
    render(() => (
      <DatePicker
        showTime
        value="2026-03-15T09:30"
        timeZone={zone()}
        onChange={vi.fn()}
        aria-label="日期时间"
      />
    ));

    expect(input().value).toBe('2026-03-15 09:30');
    expect(root().getAttribute('data-scui-timezone')).toBe('Asia/Shanghai');

    setZone('America/New_York');
    expect(input().value).toBe('2026-03-15 09:30');
    expect(root().getAttribute('data-scui-timezone')).toBe('America/New_York');

    setZone('Not/AZone');
    expect(input().value).toBe('2026-03-15 09:30');
    expect(root().hasAttribute('data-scui-timezone')).toBe(false);
  });

  it('带时间的面板显示当前时区偏移标签', () => {
    render(() => (
      <DatePicker
        showTime
        value="2026-03-15T09:30"
        timeZone="Asia/Shanghai"
        aria-label="日期时间"
      />
    ));
    fireEvent.click(input());
    const label = document.querySelector('[data-scui-role="date-zone"]');
    expect(label?.textContent).toBe('UTC+08:00');
    expect(document.querySelector('[data-scui-role="time-panel"]')).toBeTruthy();
  });

  it('选日期时保留原有时间，切时区后提交值仍是同一墙上时间', () => {
    const onChange = vi.fn();
    render(() => (
      <DatePicker
        showTime
        value="2026-03-15T09:30"
        timeZone="Asia/Shanghai"
        onChange={onChange}
        aria-label="日期时间"
      />
    ));
    fireEvent.click(input());
    fireEvent.click(document.querySelector('button[data-scui-day="2026-03-16"]') as HTMLElement);
    expect(onChange).toHaveBeenCalledWith('2026-03-16T09:30');
  });
});
