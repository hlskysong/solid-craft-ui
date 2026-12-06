/**
 * Slider 单测（T5-08）：指针写值 / 键盘步进 / 区间保序 / 受控不回弹 / 刻度与输入 / 禁用。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Slider } from './Slider';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const rail = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-scui-role="slider-rail"]')!;
const handles = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="slider-handle"]'),
];

function stubRail(width = 100): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width,
    right: width,
    top: 0,
    bottom: 0,
    height: 4,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
}

describe('Slider T5-08', () => {
  it('指针：点横条按比例写入并按步距对齐', () => {
    stubRail();
    const onChange = vi.fn();
    render(() => <Slider defaultValue={0} step={5} onChange={onChange} aria-label="单值选择" />);
    fireEvent.pointerDown(rail(), { clientX: 27, pointerId: 1 });
    expect(onChange.mock.calls[0]?.[0]).toBe(25);
    expect(handles()[0]).toHaveAttribute('aria-valuenow', '25');
  });

  it('键盘：方向键 / PageUp / Home / End 走同一写入出口', () => {
    const onChange = vi.fn();
    render(() => <Slider defaultValue={30} onChange={onChange} aria-label="单值选择" />);
    const handle = handles()[0]!;
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.keyDown(handle, { key: 'PageUp' });
    expect(onChange.mock.calls.map((call) => call[0])).toEqual([31, 41]);
    fireEvent.keyDown(handle, { key: 'Home' });
    fireEvent.keyDown(handle, { key: 'End' });
    expect(handles()[0]).toHaveAttribute('aria-valuenow', '100');
  });

  it('范围：两个端点保序，不越过另一端', () => {
    stubRail();
    const onChange = vi.fn();
    render(() => (
      <Slider defaultValue={[20, 80]} range onChange={onChange} aria-label="范围选择" />
    ));
    expect(handles()).toHaveLength(2);
    fireEvent.keyDown(handles()[0]!, { key: 'End' });
    expect(onChange.mock.calls[0]?.[0]).toEqual([80, 80]);
    fireEvent.pointerDown(rail(), { clientX: 90, pointerId: 2 });
    expect(onChange.mock.calls[1]?.[0]).toEqual([80, 90]);
  });

  it('受控值不回弹：只发回调，显示仍由外部值决定', () => {
    const onChange = vi.fn();
    render(() => <Slider value={40} onChange={onChange} aria-label="单值选择" />);
    fireEvent.keyDown(handles()[0]!, { key: 'ArrowRight' });
    expect(onChange.mock.calls[0]?.[0]).toBe(41);
    expect(handles()[0]).toHaveAttribute('aria-valuenow', '40');
  });

  it('刻度与数值输入：输入框与拖动共用写入出口', () => {
    const [value, setValue] = createSignal(30);
    render(() => (
      <Slider
        value={value()}
        onChange={setValue}
        marks={{ 0: '0', 50: '50', 100: '100' }}
        showInput
        aria-label="单值选择"
      />
    ));
    expect(document.querySelectorAll('[data-scui-role="slider-mark"]')).toHaveLength(3);
    const input = document.querySelector<HTMLInputElement>(
      '[data-scui-role="slider-inputs"] input',
    )!;
    fireEvent.input(input, { target: { value: '70' } });
    expect(value()).toBe(70);
    expect(handles()[0]).toHaveAttribute('aria-valuenow', '70');
  });

  it('禁用：指针与键盘都不改值', () => {
    stubRail();
    const onChange = vi.fn();
    render(() => <Slider defaultValue={30} disabled onChange={onChange} aria-label="单值选择" />);
    fireEvent.pointerDown(rail(), { clientX: 80, pointerId: 3 });
    fireEvent.keyDown(handles()[0]!, { key: 'ArrowRight' });
    expect(onChange).not.toHaveBeenCalled();
    expect(handles()[0]).toHaveAttribute('aria-valuenow', '30');
    expect(handles()[0]).toHaveAttribute('aria-disabled', 'true');
  });
});
