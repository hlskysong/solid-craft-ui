/**
 * Progress 单测（T5-11）：三档呈现 / 状态语义 / 数值无障碍 / 自定义文案。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';

import { Progress } from './Progress';

afterEach(cleanup);

describe('Progress T5-11', () => {
  it('线档：宽度直接吃 percent，不内部改写', () => {
    render(() => <Progress percent={42.5} />);
    const root = document.querySelector('[data-scui-role="progress"]')!;
    const fill = document.querySelector<HTMLElement>('[data-scui-role="progress-fill"]')!;
    expect(root).toHaveAttribute('data-scui-variant', 'line');
    expect(fill.style.width).toBe('42.5%');
  });

  it('圆形档：pathLength=100 让 dasharray 直接用百分比', () => {
    render(() => <Progress percent={68} variant="circle" />);
    const circle = document.querySelector('[data-scui-role="progress-circle"]')!;
    const fill = document.querySelector('[data-scui-role="progress-circle-fill"]')!;
    expect(circle.getAttribute('viewBox')).toBe('0 0 100 100');
    expect(fill).toHaveAttribute('pathLength', '100');
    expect(fill).toHaveAttribute('stroke-dasharray', '68 100');
  });

  it('分段档：段数由调用方给定，零 JS 算术', () => {
    render(() => <Progress percent={60} variant="steps" steps={4} />);
    const steps = document.querySelectorAll('[data-scui-role="progress-step"]');
    expect(steps).toHaveLength(4);
    expect(steps[2]?.getAttribute('style')).toContain('--scui-progress-index: 2');
  });

  it('状态落 data 属性，四态取值域独立', () => {
    const { unmount } = render(() => <Progress percent={30} status="error" />);
    expect(document.querySelector('[data-scui-role="progress"]')).toHaveAttribute(
      'data-scui-status',
      'error',
    );
    unmount();
    render(() => <Progress percent={30} status="success" />);
    expect(document.querySelector('[data-scui-role="progress"]')).toHaveAttribute(
      'data-scui-status',
      'success',
    );
  });

  it('无障碍：progressbar 三值齐全，可隐藏文案与自定义格式', () => {
    const { unmount } = render(() => <Progress percent={80} showInfo={false} />);
    const root = document.querySelector('[data-scui-role="progress"]')!;
    expect(root).toHaveAttribute('role', 'progressbar');
    expect(root).toHaveAttribute('aria-valuenow', '80');
    expect(root).toHaveAttribute('aria-valuemin', '0');
    expect(root).toHaveAttribute('aria-valuemax', '100');
    expect(document.querySelector('[data-scui-role="progress-info"]')).toBeNull();
    unmount();
    render(() => <Progress percent={80} format={(p) => `${p} 格`} />);
    expect(document.querySelector('[data-scui-role="progress-info"]')!.textContent).toContain(
      '80 格',
    );
  });
});
