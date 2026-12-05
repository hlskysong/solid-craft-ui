/**
 * TreeSelect 单测（T5-07）：单选回显 / 多选级联 / 搜索过滤 / 异步加载 / 清除。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TreeNode } from '../tree';
import { TreeSelect } from './TreeSelect';
import type { TreeSelectNode } from './types';

afterEach(cleanup);

const data: TreeSelectNode[] = [
  {
    key: 'a',
    title: '甲目录',
    children: [
      { key: 'a-1', title: '甲一' },
      { key: 'a-2', title: '甲二' },
    ],
  },
  { key: 'b', title: '乙目录' },
];

const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-scui-role="tree-select-trigger"]')!;
const treeItem = (key: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-scui-key="${key}"]`)!;

describe('TreeSelect T5-07', () => {
  it('单选：受控值回显标题，点树节点提交新 key', () => {
    const onChange = vi.fn();
    render(() => (
      <TreeSelect
        data={data}
        value={['a-1']}
        onChange={onChange}
        defaultExpandedKeys={['a']}
        aria-label="树选择"
      />
    ));
    expect(trigger().textContent).toContain('甲一');
    fireEvent.click(trigger());
    expect(treeItem('a-1')).toBeTruthy();
    fireEvent.click(treeItem('a-1').querySelector('[data-scui-role="tree-title"]')!);
    expect(onChange.mock.calls[0]?.[0]).toEqual(['a-1']);
    expect(onChange.mock.calls[0]?.[1].map((node: TreeNode) => node.title)).toEqual(['甲一']);
  });

  it('多选：勾选框走 Tree 级联，回调给出勾选 key 集', () => {
    const onChange = vi.fn();
    render(() => (
      <TreeSelect
        data={data}
        multiple
        defaultExpandedKeys={['a']}
        onChange={onChange}
        aria-label="树选择"
      />
    ));
    fireEvent.click(trigger());
    fireEvent.click(treeItem('a').querySelector('[data-scui-role="tree-checkbox"]')!);
    expect(onChange.mock.calls[0]?.[0]).toEqual(['a', 'a-1', 'a-2']);
    expect(treeItem('a').getAttribute('aria-checked')).toBe('true');
  });

  it('搜索过滤：只留命中节点及其祖先链', () => {
    render(() => <TreeSelect data={data} searchable aria-label="树选择" />);
    fireEvent.click(trigger());
    const search = document.querySelector<HTMLInputElement>(
      '[data-scui-role="tree-select-search"]',
    )!;
    fireEvent.input(search, { target: { value: '甲二' } });
    expect(document.querySelector('[data-scui-key="a"]')).toBeTruthy();
    expect(document.querySelector('[data-scui-key="a-2"]')).toBeTruthy();
    expect(document.querySelector('[data-scui-key="a-1"]')).toBeNull();
    expect(document.querySelector('[data-scui-key="b"]')).toBeNull();
  });

  it('异步加载：展开末端触发 loadData，回调来自 Tree 原样透传', async () => {
    const loadData = vi.fn(async () => [{ key: 'a-x', title: '加载项' }]);
    render(() => (
      <TreeSelect data={[{ key: 'a', title: '甲' }]} loadData={loadData} aria-label="树选择" />
    ));
    fireEvent.click(trigger());
    fireEvent.click(treeItem('a').querySelector('[data-scui-role="tree-switch"]')!);
    await waitFor(() => expect(loadData).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(treeItem('a-x')).toBeTruthy());
  });

  it('值桥：signal 回写后触发器回显多个标题', () => {
    function Harness() {
      const [value, setValue] = createSignal<string[]>([]);
      return (
        <TreeSelect
          data={data}
          value={value()}
          onChange={setValue}
          multiple
          defaultExpandedKeys={['a']}
          aria-label="树选择"
        />
      );
    }
    render(Harness);
    expect(trigger().textContent).toContain('请选择');
    fireEvent.click(trigger());
    fireEvent.click(treeItem('a-1').querySelector('[data-scui-role="tree-checkbox"]')!);
    expect(trigger().textContent).toContain('甲一');
  });

  it('清除按钮：有值时清空', () => {
    const onChange = vi.fn();
    render(() => (
      <TreeSelect data={data} value={['a-1']} onChange={onChange} clearable aria-label="树选择" />
    ));
    fireEvent.click(document.querySelector<HTMLElement>('[data-scui-role="tree-select-clear"]')!);
    expect(onChange).toHaveBeenCalledWith([], []);
  });
});
