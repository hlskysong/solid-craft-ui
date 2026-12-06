/**
 * Rate 单测（T5-08）：整星点击 / 半星点击 / 清除 / 受控不回弹 / 键盘 / 只读禁用。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Rate } from './Rate';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const control = (): HTMLElement => document.querySelector<HTMLElement>('[role="slider"]')!;
const stars = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="rate-star"]'),
];

function stubStar(width = 24): void {
  vi.spyOn(HTMLSpanElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width,
    right: width,
    top: 0,
    bottom: 24,
    height: 24,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
}

describe('Rate T5-08', () => {
  it('整星：点击第四颗星写入 4', () => {
    const onChange = vi.fn();
    render(() => <Rate defaultValue={0} onChange={onChange} aria-label="星级选择" />);
    expect(stars()).toHaveLength(5);
    fireEvent.click(stars()[3]!);
    expect(onChange.mock.calls[0]?.[0]).toBe(4);
    expect(control()).toHaveAttribute('aria-valuenow', '4');
  });

  it('半星：左半边取半档，右半边取整档', () => {
    stubStar();
    const onChange = vi.fn();
    render(() => <Rate defaultValue={0} allowHalf onChange={onChange} aria-label="半星选择" />);
    fireEvent.click(stars()[2]!, { clientX: 5 });
    expect(onChange.mock.calls[0]?.[0]).toBe(2.5);
    fireEvent.click(stars()[3]!, { clientX: 20 });
    expect(onChange.mock.calls[1]?.[0]).toBe(4);
  });

  it('清除：再次点击同值归零，清除按钮也走同一出口', () => {
    const onChange = vi.fn();
    render(() => <Rate defaultValue={4} clearable onChange={onChange} aria-label="可清除星级" />);
    fireEvent.click(stars()[3]!);
    expect(onChange.mock.calls[0]?.[0]).toBe(0);
    fireEvent.click(stars()[1]!);
    expect(onChange.mock.calls[1]?.[0]).toBe(2);
    expect(document.querySelector('[data-scui-role="rate-clear"]')).toBeTruthy();
    fireEvent.click(document.querySelector<HTMLElement>('[data-scui-role="rate-clear"]')!);
    expect(onChange.mock.calls[2]?.[0]).toBe(0);
  });

  it('受控值不回弹：只发回调，显示仍由外部值决定', () => {
    const onChange = vi.fn();
    render(() => <Rate value={3} onChange={onChange} aria-label="星级选择" />);
    fireEvent.click(stars()[4]!);
    expect(onChange.mock.calls[0]?.[0]).toBe(5);
    expect(control()).toHaveAttribute('aria-valuenow', '3');
  });

  it('键盘：方向键按档步进，Home / End 直达两端', () => {
    const [value, setValue] = createSignal(2);
    render(() => <Rate value={value()} onChange={setValue} aria-label="星级选择" />);
    fireEvent.keyDown(control(), { key: 'ArrowRight' });
    fireEvent.keyDown(control(), { key: 'ArrowLeft' });
    fireEvent.keyDown(control(), { key: 'End' });
    fireEvent.keyDown(control(), { key: 'Home' });
    expect(value()).toBe(0);
  });

  it('只读与禁用：不写值且焦点移出 Tab 顺序', () => {
    const onChange = vi.fn();
    render(() => (
      <>
        <Rate value={3} readOnly onChange={onChange} aria-label="只读星级" />
        <Rate value={3} disabled onChange={onChange} aria-label="禁用星级" />
      </>
    ));
    const controls = [...document.querySelectorAll<HTMLElement>('[role="slider"]')];
    for (const item of controls) {
      fireEvent.click(item.querySelectorAll('[data-scui-role="rate-star"]')[4]!);
      fireEvent.keyDown(item, { key: 'ArrowRight' });
      expect(item).toHaveAttribute('tabindex', '-1');
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(controls[0]).toHaveAttribute('aria-readonly', 'true');
    expect(controls[1]).toHaveAttribute('aria-disabled', 'true');
  });
});
