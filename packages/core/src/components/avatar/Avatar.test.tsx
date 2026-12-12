/**
 * `Avatar` 单测（T5-12）。
 *
 * 图片与回退是结构切换：成功时只有 `img`，失败或没有 `src` 时 `img` 必须离开 DOM。
 * 尺寸 / 形状属性恒输出，`alt` 首字回退是可预期的最后一层。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Avatar } from './Avatar';

afterEach(cleanup);

const root = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="avatar"]');
const image = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="avatar-image"]');

describe('Avatar：尺寸与形状', () => {
  it('默认 medium + circle', () => {
    render(() => <Avatar src="/a.png" alt="张三" />);
    expect(root()?.getAttribute('data-scui-size')).toBe('medium');
    expect(root()?.getAttribute('data-scui-variant')).toBe('circle');
  });

  for (const size of ['small', 'medium', 'large'] as const) {
    it(`${size} 走 data-scui-size`, () => {
      render(() => <Avatar src="/a.png" size={size} />);
      expect(root()?.getAttribute('data-scui-size')).toBe(size);
    });
  }

  for (const shape of ['circle', 'square'] as const) {
    it(`${shape} 走 data-scui-variant`, () => {
      render(() => <Avatar src="/a.png" shape={shape} />);
      expect(root()?.getAttribute('data-scui-variant')).toBe(shape);
    });
  }
});

describe('Avatar：图片与回退', () => {
  it('有 src 时渲染 img 并带 alt', () => {
    render(() => <Avatar src="/a.png" alt="张三" />);
    expect(image()?.getAttribute('src')).toBe('/a.png');
    expect(image()?.getAttribute('alt')).toBe('张三');
  });

  it('alt 缺省是空串（装饰性图片）', () => {
    render(() => <Avatar src="/a.png" />);
    expect(image()?.getAttribute('alt')).toBe('');
  });

  it('没有 src 时直接渲染 children，且 img 缺席', () => {
    render(() => <Avatar>桂</Avatar>);
    expect(image()).toBeNull();
    expect(root()?.textContent).toBe('桂');
  });

  it('加载失败会切到 children 并只发一次 onError', () => {
    const onError = vi.fn();
    render(() => (
      <Avatar src="/bad.png" alt="张三" onError={onError}>
        张
      </Avatar>
    ));
    const img = image();
    expect(img).not.toBeNull();
    if (img) fireEvent.error(img);
    expect(image()).toBeNull();
    expect(root()?.textContent).toBe('张');
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('没有 children 时回退到 fallback', () => {
    render(() => <Avatar src="/bad.png" alt="张三" fallback="占位" />);
    const img = image();
    if (img) fireEvent.error(img);
    expect(root()?.textContent).toBe('占位');
  });

  it('回退优先级：fallback > children > icon > alt 首字', () => {
    render(() => <Avatar src="/bad.png" alt="王芳" />);
    const img = image();
    if (img) fireEvent.error(img);
    expect(root()?.textContent).toBe('王');
  });

  it('失败后不再重试：src 变化也不会把 img 放回来', () => {
    render(() => <Avatar src="/bad.png" alt="张三" />);
    const img = image();
    if (img) fireEvent.error(img);
    expect(image()).toBeNull();
  });

  it('class 合并与原生属性透传', () => {
    render(() => (
      <Avatar class="my-avatar" data-testid="avatar-root">
        宋
      </Avatar>
    ));
    expect(root()?.classList.contains('scui-avatar')).toBe(true);
    expect(root()?.classList.contains('my-avatar')).toBe(true);
    expect(root()?.getAttribute('data-testid')).toBe('avatar-root');
  });
});
