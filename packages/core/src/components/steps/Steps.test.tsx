/**
 * Steps 单测（T5-10）：状态推导 / 当前步 / 线型与内联 / 垂直 / 点击。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Steps } from './Steps';
import type { StepItem } from './types';

afterEach(cleanup);

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成' },
];

const itemsByStatus = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="steps-item"]'),
];

describe('Steps T5-10', () => {
  it('状态推导：前序 finish / 当前 process / 后序 wait', () => {
    render(() => <Steps items={items} current={1} />);
    const nodes = itemsByStatus();
    expect(nodes[0]).toHaveAttribute('data-scui-step-status', 'finish');
    expect(nodes[1]).toHaveAttribute('data-scui-step-status', 'process');
    expect(nodes[2]).toHaveAttribute('data-scui-step-status', 'wait');
  });

  it('当前节点带 aria-current=step，越界收敛', () => {
    render(() => <Steps items={items} current={99} />);
    const nodes = itemsByStatus();
    expect(nodes[2]).toHaveAttribute('aria-current', 'step');
    expect(nodes[2]).toHaveAttribute('data-scui-current');
  });

  it('错误态：当前节点 status=error', () => {
    render(() => <Steps items={items} current={1} status="error" />);
    expect(itemsByStatus()[1]).toHaveAttribute('data-scui-step-status', 'error');
    expect(document.querySelector('[data-scui-role="steps-icon"]')).toBeTruthy();
  });

  it('变体与方向：内联 / 垂直落 data 属性', () => {
    render(() => <Steps items={items} variant="inline" direction="vertical" />);
    const root = document.querySelector('[data-scui-role="steps-root"]')!;
    expect(root).toHaveAttribute('data-scui-variant', 'inline');
    expect(root).toHaveAttribute('data-scui-orientation', 'vertical');
  });

  it('点击：传 onChange 才渲染按钮并回写索引', () => {
    const onChange = vi.fn();
    const { unmount } = render(() => <Steps items={items} />);
    expect(document.querySelector('[data-scui-role="steps-button"]')).toBeNull();
    unmount();
    render(() => <Steps items={items} onChange={onChange} />);
    const buttons = document.querySelectorAll('[data-scui-role="steps-button"]');
    expect(buttons).toHaveLength(3);
    fireEvent.click(buttons[2]!);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('ol 列表语义与可访问名称', () => {
    render(() => <Steps items={items} aria-label="办理流程" />);
    const list = document.querySelector('[data-scui-role="steps"]')!;
    expect(list.tagName).toBe('OL');
    expect(list).toHaveAttribute('aria-label', '办理流程');
    expect(document.querySelector('[data-scui-role="steps-item"]')!.tagName).toBe('LI');
  });
});
