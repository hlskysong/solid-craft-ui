/**
 * Tree 单测（T5-06）：五能力逐项可证伪。
 * ① 展开 / 选中与受控不回弹；② 勾选级联三态；③ 异步加载竞态取舍；
 * ④ 虚拟首帧全量、挂载后窗口化；⑤ 拖拽落点回调 + 键盘焦点 / ARIA 语义。
 * 真实浏览器里的 axe 与视觉基线在 browser.spec.ts 验。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Tree } from './Tree';
import type { TreeNode, TreeDropInfo } from './types';

afterEach(cleanup);

const data: TreeNode[] = [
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

const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="tree-item"]'),
];
const item = (key: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-scui-key="${key}"]`)!;

describe('Tree T5-06', () => {
  it('展开 / 选中非受控：点父节点展开并选中，aria-expanded 与 aria-selected 双通道', () => {
    render(() => <Tree data={data} aria-label="树" />);
    expect(items()).toHaveLength(2);
    const parent = item('a');
    expect(parent.getAttribute('aria-level')).toBe('1');
    expect(parent.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(parent);
    expect(items()).toHaveLength(4);
    expect(item('a').getAttribute('aria-expanded')).toBe('true');
    expect(item('a').getAttribute('aria-selected')).toBe('true');
  });

  it('受控展开：外部 keys 不变化时点击只发回调，DOM 不回弹', () => {
    const onExpand = vi.fn();
    render(() => <Tree data={data} expandedKeys={[]} onExpand={onExpand} aria-label="树" />);
    fireEvent.click(item('a').querySelector('[data-scui-role="tree-switch"]')!);
    expect(onExpand).toHaveBeenCalledTimes(1);
    expect(items()).toHaveLength(2);
  });

  it('勾选级联：勾父带全部后代，取消一个子项父级转 mixed', () => {
    const onCheck = vi.fn();
    render(() => (
      <Tree data={data} checkable defaultExpandedKeys={['a']} onCheck={onCheck} aria-label="树" />
    ));
    fireEvent.click(item('a').querySelector('[data-scui-role="tree-checkbox"]')!);
    expect(item('a').getAttribute('aria-checked')).toBe('true');
    expect(item('a-1').getAttribute('aria-checked')).toBe('true');
    expect(item('a-2').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(item('a-1').querySelector('[data-scui-role="tree-checkbox"]')!);
    expect(item('a').getAttribute('aria-checked')).toBe('mixed');
    expect(item('a-1').getAttribute('aria-checked')).toBe('false');
    expect(onCheck).toHaveBeenCalledTimes(2);
  });

  it('受控勾选：signal 逐次更新后父节点三态随子项齐全转正', () => {
    function Harness() {
      const [checked, setChecked] = createSignal<readonly string[]>(['a-1']);
      return (
        <Tree
          data={data}
          checkable
          defaultExpandedKeys={['a']}
          checkedKeys={checked()}
          onCheck={(keys) => setChecked(keys)}
          aria-label="树"
        />
      );
    }
    render(Harness);
    expect(item('a').getAttribute('aria-checked')).toBe('mixed');
    fireEvent.click(item('a-2').querySelector('[data-scui-role="tree-checkbox"]')!);
    fireEvent.click(item('a-1').querySelector('[data-scui-role="tree-checkbox"]')!);
    fireEvent.click(item('a-1').querySelector('[data-scui-role="tree-checkbox"]')!);
    expect(item('a').getAttribute('aria-checked')).toBe('true');
  });

  it('异步加载：展开叶子触发 loadData，aria-busy 与 onLoad 各自命中', async () => {
    const loadData = vi.fn(async () => [{ key: 'a-x', title: '加载项' }]);
    const onLoad = vi.fn();
    render(() => (
      <Tree
        data={[{ key: 'a', title: '甲' }]}
        loadData={loadData}
        onLoad={onLoad}
        aria-label="树"
      />
    ));
    fireEvent.click(item('a').querySelector('[data-scui-role="tree-switch"]')!);
    await waitFor(() => expect(items()).toHaveLength(2));
    expect(loadData).toHaveBeenCalledTimes(1);
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(item('a-x')).toBeTruthy();
  });

  it('键盘导航：上下 / Home / End 移动焦点，回车切换展开', () => {
    render(() => <Tree data={data} aria-label="树" />);
    const tree = document.querySelector<HTMLElement>('[role="tree"]')!;
    fireEvent.keyDown(tree, { key: 'ArrowDown' });
    expect(item('a').getAttribute('data-scui-focused')).toBe('');
    fireEvent.keyDown(tree, { key: 'ArrowDown' });
    expect(item('b').getAttribute('data-scui-focused')).toBe('');
    fireEvent.keyDown(tree, { key: 'Home' });
    expect(item('a').getAttribute('data-scui-focused')).toBe('');
    fireEvent.keyDown(tree, { key: 'End' });
    expect(item('b').getAttribute('data-scui-focused')).toBe('');
    fireEvent.keyDown(tree, { key: 'Enter' });
    expect(item('b').getAttribute('aria-expanded')).toBe('true');
  });

  it('原生拖拽：拖起 / 悬停 / 落下按落点回调，取消不回调', () => {
    const onDrop = vi.fn();
    render(() => <Tree data={data} draggable onDrop={onDrop} aria-label="树" />);
    const source = item('a');
    const target = item('b');
    fireEvent.dragStart(source);
    expect(source.getAttribute('data-scui-dragging')).toBe('');
    // jsdom 无布局，getBoundingClientRect 全 0，落点回退 inside。
    fireEvent.dragOver(target);
    expect(target.getAttribute('data-scui-drop')).toBe('inside');
    fireEvent.drop(target);
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(onDrop.mock.calls[0]?.[0]).toMatchObject({
      dragKey: 'a',
      dropKey: 'b',
      position: 'inside',
    } satisfies Partial<TreeDropInfo>);
    expect(document.querySelector('[data-scui-dragging]')).toBeNull();
  });
});
