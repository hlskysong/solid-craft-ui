/**
 * `Badge` 单测（T5-12）。
 *
 * 钉住三件事：形态与配色属性恒输出、计数在「上限 / 零值 / 圆点」三种边界下的
 * 显示与缺席、以及无障碍文案。五档配色的视觉差异交给视觉基线。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it } from 'vitest';

import { Badge } from './Badge';

afterEach(cleanup);

const root = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="badge"]');
const countNode = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="badge-count"]');

describe('Badge：形态与配色', () => {
  it('默认 color=danger、variant=count，两者恒输出', () => {
    render(() => <Badge count={3} />);
    expect(root()?.getAttribute('data-scui-color')).toBe('danger');
    expect(root()?.getAttribute('data-scui-variant')).toBe('count');
  });

  for (const color of ['primary', 'neutral', 'success', 'warning', 'danger'] as const) {
    it(`${color} 走同一个 data-scui-color`, () => {
      render(() => <Badge count={1} color={color} />);
      expect(root()?.getAttribute('data-scui-color')).toBe(color);
    });
  }

  it('dot 为真时 variant 切到 dot', () => {
    render(() => <Badge dot />);
    expect(root()?.getAttribute('data-scui-variant')).toBe('dot');
  });

  it('class 合并且原生属性透传', () => {
    render(() => <Badge count={2} class="my-badge" data-testid="badge-root" />);
    expect(root()?.classList.contains('scui-badge')).toBe(true);
    expect(root()?.classList.contains('my-badge')).toBe(true);
    expect(root()?.getAttribute('data-testid')).toBe('badge-root');
  });
});

describe('Badge：计数边界', () => {
  it('渲染计数文本与无障碍文案', () => {
    render(() => <Badge count={5} />);
    expect(countNode()?.textContent).toBe('5');
    expect(countNode()?.getAttribute('aria-label')).toBe('未读 5');
    expect(countNode()?.getAttribute('role')).toBe('status');
  });

  it('label 覆盖无障碍前缀', () => {
    render(() => <Badge count={5} label="待处理" />);
    expect(countNode()?.getAttribute('aria-label')).toBe('待处理 5');
  });

  it('超过 maxCount 显示上限加号', () => {
    render(() => <Badge count={120} maxCount={99} />);
    expect(countNode()?.textContent).toBe('99+');
  });

  it('count 为 0 时默认不渲染计数节点', () => {
    render(() => <Badge count={0} />);
    expect(countNode()).toBeNull();
  });

  it('showZero 让 0 也显示', () => {
    render(() => <Badge count={0} showZero />);
    expect(countNode()?.textContent).toBe('0');
  });

  it('圆点形态无视 count=0 恒显示，且文案是「有新内容」', () => {
    render(() => <Badge dot count={0} />);
    expect(countNode()?.getAttribute('aria-label')).toBe('有新内容');
    expect(countNode()?.textContent).toBe('');
  });

  it('count 是响应式的', () => {
    const [count, setCount] = createSignal(0);
    render(() => <Badge count={count()} />);
    expect(countNode()).toBeNull();
    setCount(4);
    expect(countNode()?.textContent).toBe('4');
    setCount(0);
    expect(countNode()).toBeNull();
  });

  it('包裹内容渲染在 badge-content 里，且计数与内容并存', () => {
    render(() => (
      <Badge count={9}>
        <button type="button">消息</button>
      </Badge>
    ));
    const content = document.querySelector<HTMLElement>('[data-scui-role="badge-content"]');
    expect(content?.textContent).toBe('消息');
    expect(countNode()?.textContent).toBe('9');
  });

  it('负数按「有计数」显示', () => {
    render(() => <Badge count={-2} />);
    expect(countNode()?.textContent).toBe('-2');
  });
});
