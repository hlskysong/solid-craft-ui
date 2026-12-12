/**
 * `Timeline` 单测（T5-12）。
 *
 * 结构契约：ul / li 语义、节点配色恒输出、末项 data-scui-last 只落在最后、
 * pending 节点额外输出 data-scui-pending。连接线是纯 CSS，不在单测范围。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';

import { Timeline } from './Timeline';

afterEach(cleanup);

const items = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="timeline-item"]'),
];

describe('Timeline：结构', () => {
  it('根是 ul、条目是 li，且按顺序渲染', () => {
    render(() => (
      <Timeline
        items={[
          { key: 'a', content: '第一步' },
          { key: 'b', content: '第二步' },
        ]}
      />
    ));
    const root = document.querySelector<HTMLElement>('[data-scui-role="timeline"]');
    expect(root?.tagName).toBe('UL');
    expect(items().map((node) => node.tagName)).toEqual(['LI', 'LI']);
    expect(items()[0]?.textContent).toContain('第一步');
  });

  it('默认 variant=left，mode 可切 alternate', () => {
    render(() => <Timeline items={[{ content: 'A' }]} />);
    expect(
      document.querySelector('[data-scui-role="timeline"]')?.getAttribute('data-scui-variant'),
    ).toBe('left');
    cleanup();
    render(() => <Timeline items={[{ content: 'A' }]} mode="alternate" />);
    expect(
      document.querySelector('[data-scui-role="timeline"]')?.getAttribute('data-scui-variant'),
    ).toBe('alternate');
  });

  it('默认节点配色是 primary，显式 color 覆盖', () => {
    render(() => <Timeline items={[{ content: 'A' }, { content: 'B', color: 'danger' }]} />);
    expect(items()[0]?.getAttribute('data-scui-color')).toBe('primary');
    expect(items()[1]?.getAttribute('data-scui-color')).toBe('danger');
  });

  it('label 渲染在 timeline-label 里', () => {
    render(() => <Timeline items={[{ label: '09:12', content: '提交' }]} />);
    const label = document.querySelector<HTMLElement>('[data-scui-role="timeline-label"]');
    expect(label?.textContent).toBe('09:12');
  });

  it('只有最后一项带 data-scui-last', () => {
    render(() => <Timeline items={[{ content: 'A' }, { content: 'B' }, { content: 'C' }]} />);
    const marks = items().map((node) => node.hasAttribute('data-scui-last'));
    expect(marks).toEqual([false, false, true]);
  });

  it('pending 节点出现后，最后一条普通项不再带 data-scui-last', () => {
    render(() => <Timeline items={[{ content: 'A' }, { content: 'B' }]} pending="进行中" />);
    expect(items().map((node) => node.hasAttribute('data-scui-last'))).toEqual([false, false]);
    const pending = document.querySelector<HTMLElement>('[data-scui-role="timeline-pending"]');
    expect(pending?.hasAttribute('data-scui-last')).toBe(true);
    // pending 圆点是空内容（空心由 CSS 按 role 画），不再新增状态属性。
    expect(pending?.querySelector('[data-scui-role="timeline-dot"]')?.textContent).toBe('');
  });

  it('自定义 dot 渲染在节点内', () => {
    render(() => (
      <Timeline items={[{ content: 'A', dot: <span data-testid="custom-dot">*</span> }]} />
    ));
    const dot = document.querySelector<HTMLElement>('[data-testid="custom-dot"]');
    expect(dot?.textContent).toBe('*');
  });

  it('轨道是 aria-hidden 的装饰节点', () => {
    render(() => <Timeline items={[{ content: 'A' }]} />);
    const rail = items()[0]?.querySelector('.scui-timeline__rail');
    expect(rail?.getAttribute('aria-hidden')).toBe('true');
  });
});
