/**
 * Cascader 单测（T5-07）：逐列下钻 / 受控回弹 / 搜索命中 / 异步加载 / 清除。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TreeNode } from '../tree';
import { Cascader } from './Cascader';
import type { CascaderOption } from './types';

afterEach(cleanup);

const options: CascaderOption[] = [
  {
    key: 'a',
    title: '甲目录',
    children: [
      { key: 'a-1', title: '甲一' },
      { key: 'a-2', title: '甲二' },
    ],
  },
  {
    key: 'b',
    title: '乙目录',
    children: [{ key: 'b-1', title: '乙一' }],
  },
];

const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-scui-role="cascader-trigger"]')!;
const option = (key: string): HTMLElement =>
  document.querySelector<HTMLElement>(
    `[data-scui-role="cascader-option"][data-scui-key="${key}"]`,
  )!;

describe('Cascader T5-07', () => {
  it('逐列下钻：点父节点出现第二列，点叶子回填完整路径', () => {
    const onChange = vi.fn();
    render(() => <Cascader options={options} onChange={onChange} aria-label="级联" />);
    fireEvent.click(trigger());
    expect(document.querySelectorAll('[data-scui-role="cascader-column"]')).toHaveLength(1);
    expect(option('a')).toBeTruthy();
    fireEvent.click(option('a'));
    expect(document.querySelectorAll('[data-scui-role="cascader-column"]')).toHaveLength(2);
    expect(option('a-1')).toBeTruthy();
    fireEvent.click(option('a-1'));
    expect(onChange.mock.calls[0]?.[0]).toEqual(['a', 'a-1']);
    expect(onChange.mock.calls[0]?.[1].map((node: TreeNode) => node.title)).toEqual([
      '甲目录',
      '甲一',
    ]);
  });

  it('受控值不回弹：外部 value 未更新时点击只发回调', () => {
    const onChange = vi.fn();
    render(() => <Cascader options={options} value={[]} onChange={onChange} aria-label="级联" />);
    fireEvent.click(trigger());
    fireEvent.click(option('a'));
    fireEvent.click(option('a-1'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.scui-cascader')?.getAttribute('data-scui-value')).toBeNull();
  });

  it('搜索命中：按标题匹配并给出完整路径，点选提交整条路径', () => {
    const onChange = vi.fn();
    render(() => <Cascader options={options} searchable onChange={onChange} aria-label="级联" />);
    fireEvent.click(trigger());
    const search = document.querySelector<HTMLInputElement>('[data-scui-role="cascader-search"]')!;
    fireEvent.input(search, { target: { value: '甲一' } });
    const hits = document.querySelectorAll('[data-scui-role="cascader-hit"]');
    expect(hits).toHaveLength(1);
    expect(hits[0]?.textContent).toContain('甲目录');
    fireEvent.click(hits[0]!);
    expect(onChange.mock.calls[0]?.[0]).toEqual(['a', 'a-1']);
    expect(onChange.mock.calls[0]?.[1].map((node: TreeNode) => node.title)).toEqual([
      '甲目录',
      '甲一',
    ]);
  });

  it('异步加载：展开末端触发 loadData，加载完成出现子节点', async () => {
    const loadData = vi.fn(async () => [{ key: 'a-x', title: '加载项' }]);
    render(() => (
      <Cascader options={[{ key: 'a', title: '甲' }]} loadData={loadData} aria-label="级联" />
    ));
    fireEvent.click(trigger());
    fireEvent.click(option('a'));
    await waitFor(() => expect(loadData).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(option('a-x')).toBeTruthy());
  });

  it('值桥：signal 回写后触发器回显路径文本', () => {
    function Harness() {
      const [value, setValue] = createSignal<string[]>([]);
      return (
        <Cascader
          options={options}
          value={value()}
          onChange={setValue}
          placeholder="占位"
          aria-label="级联"
        />
      );
    }
    render(Harness);
    expect(trigger().textContent).toContain('占位');
    fireEvent.click(trigger());
    fireEvent.click(option('a'));
    fireEvent.click(option('a-1'));
    expect(trigger().textContent).toContain('甲目录');
    expect(trigger().textContent).toContain('甲一');
  });

  it('清除按钮：有值时可清空', () => {
    const onChange = vi.fn();
    render(() => (
      <Cascader
        options={options}
        value={['a', 'a-1']}
        onChange={onChange}
        clearable
        aria-label="级联"
      />
    ));
    const clear = document.querySelector<HTMLElement>('[data-scui-role="cascader-clear"]')!;
    fireEvent.click(clear);
    expect(onChange).toHaveBeenCalledWith([], []);
  });
});
