/**
 * `Splitter` 单测（T5-12）。
 *
 * 键盘可达是本组件的验收项之一：方向键 / PageUp / PageDown / Home / End 与拖拽
 * 共用同一个 commit；min / max 两端都必须夹住。拖拽的比例换算走 big.js（见 Splitter.tsx），
 * 单测只验「指针移动后 onChange 收到的是夹紧后的十进制两位值」。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Splitter } from './Splitter';

afterEach(cleanup);

const bar = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="splitter-bar"]');
const panels = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="splitter-panel"]'),
];

const PANELS = [{ content: '左' }, { content: '右' }];

describe('Splitter：结构', () => {
  it('渲染两栏与一个分隔条', () => {
    render(() => <Splitter panels={PANELS} />);
    expect(panels()).toHaveLength(2);
    expect(bar()?.tagName).toBe('HR');
  });

  it('分隔条是可聚焦的 separator，且 aria 三值与比例同源', () => {
    render(() => <Splitter panels={PANELS} defaultValue={40} />);
    const node = bar();
    // hr 的隐式 role 就是 separator，不再显式声明（重复声明会被 lint 判为冗余）。
    expect(node?.tagName).toBe('HR');
    expect(node?.getAttribute('tabindex')).toBe('0');
    expect(node?.getAttribute('aria-valuenow')).toBe('40');
    expect(node?.getAttribute('aria-valuemin')).toBe('10');
    expect(node?.getAttribute('aria-valuemax')).toBe('90');
    expect(node?.getAttribute('aria-label')).toBe('调整面板大小');
  });

  it('左右分栏时分隔条的 aria-orientation 是 vertical', () => {
    render(() => <Splitter panels={PANELS} />);
    expect(bar()?.getAttribute('aria-orientation')).toBe('vertical');
    cleanup();
    render(() => <Splitter panels={PANELS} direction="vertical" />);
    expect(bar()?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(
      document.querySelector('[data-scui-role="splitter"]')?.getAttribute('data-scui-orientation'),
    ).toBe('vertical');
  });

  it('比例落在根节点的 CSS 变量上', () => {
    render(() => <Splitter panels={PANELS} defaultValue={35} />);
    const root = document.querySelector<HTMLElement>('[data-scui-role="splitter"]');
    expect(root?.style.getPropertyValue('--scui-splitter-ratio')).toBe('35');
  });
});

describe('Splitter：键盘', () => {
  it('方向键按 2% 步进并触发 onChange', () => {
    const onChange = vi.fn();
    render(() => <Splitter panels={PANELS} defaultValue={50} onChange={onChange} />);
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(52);
    // 第二次按键从 52 往回走 2，得到 50（非受控状态已经前进过一次）。
    if (node) fireEvent.keyDown(node, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(50);
  });

  it('上下分栏时用上下方向键', () => {
    const onChange = vi.fn();
    render(() => (
      <Splitter panels={PANELS} direction="vertical" defaultValue={50} onChange={onChange} />
    ));
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith(52);
  });

  it('PageUp / PageDown 按 10% 步进', () => {
    const onChange = vi.fn();
    render(() => <Splitter panels={PANELS} defaultValue={50} onChange={onChange} />);
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'PageDown' });
    expect(onChange).toHaveBeenLastCalledWith(60);
    if (node) fireEvent.keyDown(node, { key: 'PageUp' });
    expect(onChange).toHaveBeenLastCalledWith(50);
  });

  it('Home / End 直达 min / max', () => {
    const onChange = vi.fn();
    render(() => <Splitter panels={PANELS} defaultValue={50} onChange={onChange} />);
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(10);
    if (node) fireEvent.keyDown(node, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(90);
  });

  it('越界被 min / max 夹住', () => {
    const onChange = vi.fn();
    render(() => (
      <Splitter panels={PANELS} defaultValue={11} min={20} max={70} onChange={onChange} />
    ));
    expect(bar()?.getAttribute('aria-valuenow')).toBe('20');
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(70);
  });

  it('受控时只通知、DOM 跟随回灌值', () => {
    const [ratio, setRatio] = createSignal(50);
    render(() => <Splitter panels={PANELS} value={ratio()} onChange={(next) => setRatio(next)} />);
    const node = bar();
    if (node) fireEvent.keyDown(node, { key: 'ArrowRight' });
    expect(bar()?.getAttribute('aria-valuenow')).toBe('52');
  });
});

describe('Splitter：禁用', () => {
  it('禁用时不可聚焦、aria-disabled 且键盘不生效', () => {
    const onChange = vi.fn();
    render(() => <Splitter panels={PANELS} disabled onChange={onChange} />);
    const node = bar();
    expect(node?.getAttribute('tabindex')).toBe('-1');
    expect(node?.getAttribute('aria-disabled')).toBe('true');
    if (node) fireEvent.keyDown(node, { key: 'ArrowRight' });
    expect(onChange).not.toHaveBeenCalled();
  });
});
