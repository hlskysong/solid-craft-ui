/**
 * `List` 单测（T5-12）。
 *
 * 三段结构（头部 / 条目区 / 尾部）与条目区的三态互斥是核心契约：
 * 加载中不出现空态、空列表不出现 Spin、有数据时条目逐条渲染。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it } from 'vitest';

import { List } from './List';

afterEach(cleanup);

const root = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="list"]');
const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="list-item"]'),
];

const DATA = [
  { id: 'a', name: '甲' },
  { id: 'b', name: '乙' },
];

describe('List：结构', () => {
  it('按 dataSource 逐条渲染，条目是 li', () => {
    render(() => <List dataSource={DATA} renderItem={(item) => <span>{item.name}</span>} />);
    expect(items()).toHaveLength(2);
    expect(items()[0]?.tagName).toBe('LI');
    expect(items()[1]?.textContent).toBe('乙');
  });

  it('header / footer 按内容缺席', () => {
    render(() => <List dataSource={DATA} renderItem={(item) => item.name} />);
    expect(document.querySelector('[data-scui-role="list-header"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="list-footer"]')).toBeNull();
    cleanup();
    render(() => (
      <List dataSource={DATA} header="标题" footer="尾部" renderItem={(item) => item.name} />
    ));
    expect(document.querySelector('[data-scui-role="list-header"]')?.textContent).toBe('标题');
    expect(document.querySelector('[data-scui-role="list-footer"]')?.textContent).toBe('尾部');
  });

  it('渲染函数拿到下标', () => {
    render(() => (
      <List dataSource={DATA} renderItem={(_item, index) => <span>{`第 ${index + 1} 条`}</span>} />
    ));
    expect(items()[1]?.textContent).toBe('第 2 条');
  });

  it('size 恒输出，bordered 存在即真', () => {
    render(() => <List dataSource={DATA} renderItem={() => null} size="large" bordered />);
    expect(root()?.getAttribute('data-scui-size')).toBe('large');
    expect(root()?.getAttribute('data-scui-bordered')).toBe('');
    cleanup();
    render(() => <List dataSource={DATA} renderItem={() => null} />);
    expect(root()?.getAttribute('data-scui-size')).toBe('medium');
    expect(root()?.hasAttribute('data-scui-bordered')).toBe(false);
  });
});

describe('List：三态互斥', () => {
  it('空列表渲染 Empty，且没有条目', () => {
    render(() => <List dataSource={[]} emptyText="还没有记录" />);
    const empty = document.querySelector('[data-scui-role="list-empty"]');
    expect(empty).not.toBeNull();
    expect(empty?.textContent).toContain('还没有记录');
    expect(items()).toHaveLength(0);
  });

  it('loading 时渲染 Spin 且不出现空态', () => {
    render(() => <List dataSource={[]} loading />);
    expect(root()?.hasAttribute('data-scui-loading')).toBe(true);
    expect(document.querySelector('[data-scui-role="list-empty"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="spin"]')).not.toBeNull();
  });

  it('空态与加载态随 loading 切换', () => {
    const [loading, setLoading] = createSignal(false);
    render(() => <List dataSource={[]} loading={loading()} />);
    expect(document.querySelector('[data-scui-role="list-empty"]')).not.toBeNull();
    setLoading(true);
    expect(document.querySelector('[data-scui-role="list-empty"]')).toBeNull();
    expect(root()?.hasAttribute('data-scui-loading')).toBe(true);
  });

  it('自定义 empty 整块接管占位', () => {
    render(() => <List dataSource={[]} empty={<span data-testid="custom-empty">自定义</span>} />);
    expect(document.querySelector('[data-testid="custom-empty"]')).not.toBeNull();
  });
});
