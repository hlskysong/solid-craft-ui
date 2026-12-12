/**
 * `Segmented` 单测（T5-12）。
 *
 * 单选语义（radiogroup + 原生 radio）、受控优先级、禁用项，
 * 以及「选中态同时体现在 data-scui-current 与 :checked 双通道」。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Segmented } from './Segmented';

afterEach(cleanup);

const group = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="segmented"]');
const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="segmented-item"]'),
];
const inputs = (): HTMLInputElement[] => [
  ...document.querySelectorAll<HTMLInputElement>('[data-scui-role="segmented-input"]'),
];

const OPTIONS = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月', disabled: true },
];

describe('Segmented：单选语义', () => {
  it('根是 radiogroup，每项一个原生 radio', () => {
    render(() => <Segmented options={OPTIONS} aria-label="周期" />);
    expect(document.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe('周期');
    expect(inputs()).toHaveLength(3);
    expect(inputs()[0]?.type).toBe('radio');
  });

  it('size 恒输出，block 存在即真', () => {
    render(() => <Segmented options={OPTIONS} size="small" block />);
    expect(group()?.getAttribute('data-scui-size')).toBe('small');
    expect(group()?.hasAttribute('data-scui-block')).toBe(true);
  });
});

describe('Segmented：选中与受控', () => {
  it('defaultValue 决定初始选中项，只有它带 data-scui-current', () => {
    render(() => <Segmented options={OPTIONS} defaultValue="week" />);
    expect(items().map((node) => node.hasAttribute('data-scui-current'))).toEqual([
      false,
      true,
      false,
    ]);
    expect(inputs()[1]?.checked).toBe(true);
  });

  it('没有 defaultValue 时没有选中项', () => {
    render(() => <Segmented options={OPTIONS} />);
    expect(items().every((node) => !node.hasAttribute('data-scui-current'))).toBe(true);
  });

  it('点击切换选中并发 onChange', () => {
    const onChange = vi.fn();
    render(() => <Segmented options={OPTIONS} defaultValue="day" onChange={onChange} />);
    const label = document.querySelectorAll<HTMLElement>('[data-scui-role="segmented-label"]')[1];
    if (label) fireEvent.click(label);
    expect(items()[1]?.hasAttribute('data-scui-current')).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toBe('week');
  });

  it('受控时只通知、不自改状态，回灌后跟随', () => {
    const onChange = vi.fn();
    const [value, setValue] = createSignal('day');
    render(() => (
      <Segmented
        options={OPTIONS}
        value={value()}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    ));
    const label = document.querySelectorAll<HTMLElement>('[data-scui-role="segmented-label"]')[1];
    if (label) fireEvent.click(label);
    expect(onChange).toHaveBeenCalledWith('week');
    expect(items()[1]?.hasAttribute('data-scui-current')).toBe(true);
  });

  it('禁用项不可选也不发 onChange', () => {
    const onChange = vi.fn();
    render(() => <Segmented options={OPTIONS} defaultValue="day" onChange={onChange} />);
    expect(items()[2]?.hasAttribute('data-scui-disabled')).toBe(true);
    const label = document.querySelectorAll<HTMLElement>('[data-scui-role="segmented-label"]')[2];
    if (label) fireEvent.click(label);
    expect(onChange).not.toHaveBeenCalled();
    expect(items()[2]?.hasAttribute('data-scui-current')).toBe(false);
  });

  it('整组禁用时 radiogroup 带 aria-disabled', () => {
    render(() => <Segmented options={OPTIONS} disabled defaultValue="day" />);
    expect(document.querySelector('[role="radiogroup"]')?.getAttribute('aria-disabled')).toBe(
      'true',
    );
  });
});
