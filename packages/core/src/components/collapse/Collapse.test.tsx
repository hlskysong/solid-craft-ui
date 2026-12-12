/**
 * `Collapse` 单测（T5-12）。
 *
 * 键盘与 ARIA 由 Kobalte 输出，这里只钉组件层的四件事：
 * 受控优先级、手风琴单开、禁用不可点、`data-scui-expanded` 恒输出两态。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Collapse } from './Collapse';

afterEach(cleanup);

const triggers = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="collapse-trigger"]'),
];
const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="collapse-item"]'),
];

const ITEMS = [
  { key: 'a', title: '第一段', content: '内容一' },
  { key: 'b', title: '第二段', content: '内容二' },
];

describe('Collapse：展开态', () => {
  it('默认全部收起，data-scui-expanded 恒输出两态', () => {
    render(() => <Collapse items={ITEMS} />);
    expect(items().map((node) => node.getAttribute('data-scui-expanded'))).toEqual([
      'false',
      'false',
    ]);
    expect(triggers()[0]?.getAttribute('aria-expanded')).toBe('false');
  });

  it('defaultValue 决定初始展开项', () => {
    render(() => <Collapse items={ITEMS} defaultValue={['b']} />);
    expect(items()[1]?.getAttribute('data-scui-expanded')).toBe('true');
    expect(triggers()[1]?.getAttribute('aria-expanded')).toBe('true');
  });

  it('点击标题切换展开并发 onChange', () => {
    const onChange = vi.fn();
    render(() => <Collapse items={ITEMS} onChange={onChange} />);
    const trigger = triggers()[0];
    if (trigger) fireEvent.click(trigger);
    expect(items()[0]?.getAttribute('data-scui-expanded')).toBe('true');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toEqual(['a']);
  });

  it('多开模式下两个面板可以同时展开', () => {
    render(() => <Collapse items={ITEMS} defaultValue={['a', 'b']} />);
    expect(items().map((node) => node.getAttribute('data-scui-expanded'))).toEqual([
      'true',
      'true',
    ]);
  });

  it('手风琴模式打开第二个会收起第一个', () => {
    render(() => <Collapse items={ITEMS} accordion defaultValue={['a']} />);
    const second = triggers()[1];
    if (second) fireEvent.click(second);
    expect(items().map((node) => node.getAttribute('data-scui-expanded'))).toEqual([
      'false',
      'true',
    ]);
  });

  it('受控时只通知、不自改状态', () => {
    const onChange = vi.fn();
    render(() => <Collapse items={ITEMS} value={['a']} onChange={onChange} />);
    const second = triggers()[1];
    if (second) fireEvent.click(second);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(items()[0]?.getAttribute('data-scui-expanded')).toBe('true');
    expect(items()[1]?.getAttribute('data-scui-expanded')).toBe('false');
  });

  it('受控值回灌后 DOM 跟随', () => {
    const [value, setValue] = createSignal<string[]>(['a']);
    render(() => <Collapse items={ITEMS} value={value()} onChange={(keys) => setValue(keys)} />);
    const second = triggers()[1];
    if (second) fireEvent.click(second);
    expect(items()[1]?.getAttribute('data-scui-expanded')).toBe('true');
  });
});

describe('Collapse：禁用与外观', () => {
  it('禁用项原生 disabled 且点击不改变展开态', () => {
    render(() => (
      <Collapse items={[{ key: 'x', title: '维护中', content: '不可展开', disabled: true }]} />
    ));
    const trigger = triggers()[0] as HTMLButtonElement;
    expect(trigger.disabled).toBe(true);
    expect(items()[0]?.hasAttribute('data-scui-disabled')).toBe(true);
    fireEvent.click(trigger);
    expect(items()[0]?.getAttribute('data-scui-expanded')).toBe('false');
  });

  it('extra 渲染在面板头右侧', () => {
    render(() => (
      <Collapse items={[{ key: 'e', title: '带计数', content: '正文', extra: '3 条' }]} />
    ));
    expect(document.querySelector('[data-scui-role="collapse-extra"]')?.textContent).toBe('3 条');
  });

  it('bordered 默认开启，显式 false 关掉', () => {
    render(() => <Collapse items={ITEMS} />);
    expect(
      document.querySelector('[data-scui-role="collapse"]')?.hasAttribute('data-scui-bordered'),
    ).toBe(true);
    cleanup();
    render(() => <Collapse items={ITEMS} bordered={false} />);
    expect(
      document.querySelector('[data-scui-role="collapse"]')?.hasAttribute('data-scui-bordered'),
    ).toBe(false);
  });
});
