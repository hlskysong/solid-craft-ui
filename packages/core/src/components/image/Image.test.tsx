/**
 * `Image` 单测（T5-12）。
 *
 * 三件事：object-fit 由 props 决定、失败时 img 离开 DOM 且换成 fallback、
 * 只有 preview 为真时才有可聚焦按钮（不开预览不制造无行为的焦点点）。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Image } from './Image';

afterEach(cleanup);

const root = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-scui-role="image"]');
const img = (): HTMLImageElement | null =>
  document.querySelector<HTMLImageElement>('[data-scui-role="image-img"]');

describe('Image：渲染', () => {
  it('渲染 img 并透传 src / alt', () => {
    render(() => <Image src="/a.png" alt="设备照片" />);
    expect(img()?.getAttribute('src')).toBe('/a.png');
    expect(img()?.getAttribute('alt')).toBe('设备照片');
  });

  it('默认 object-fit 是 cover，fit 可覆盖', () => {
    render(() => <Image src="/a.png" alt="" />);
    expect(img()?.style.objectFit).toBe('cover');
    cleanup();
    render(() => <Image src="/a.png" alt="" fit="contain" />);
    expect(img()?.style.objectFit).toBe('contain');
  });

  it('数字宽高换算成 px，字符串原样', () => {
    render(() => <Image src="/a.png" alt="" width={160} height="50%" />);
    expect(root()?.style.width).toBe('160px');
    expect(root()?.style.height).toBe('50%');
  });

  it('不开预览时没有可聚焦按钮', () => {
    render(() => <Image src="/a.png" alt="设备" />);
    expect(document.querySelector('[data-scui-role="image-trigger"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="image"]')?.tagName).toBe('DIV');
  });

  it('开预览时外层是按钮且带无障碍名称', () => {
    render(() => <Image src="/a.png" alt="设备" preview />);
    const trigger = document.querySelector<HTMLElement>('[data-scui-role="image-trigger"]');
    expect(trigger?.tagName).toBe('BUTTON');
    expect(trigger?.getAttribute('aria-label')).toBe('预览：设备');
  });

  it('点击预览后挂载预览层', () => {
    render(() => <Image src="/a.png" alt="设备" preview />);
    const trigger = document.querySelector<HTMLElement>('[data-scui-role="image-trigger"]');
    if (trigger) fireEvent.click(trigger);
    expect(document.querySelector('[data-scui-role="image-preview"]')).not.toBeNull();
    expect(root()?.hasAttribute('data-scui-open')).toBe(true);
  });
});

describe('Image：失败回退', () => {
  it('加载失败后 img 离开 DOM 并渲染 fallback', () => {
    const onError = vi.fn();
    render(() => <Image src="/bad.png" alt="设备照片" fallback="图纸缺失" onError={onError} />);
    const node = img();
    expect(node).not.toBeNull();
    if (node) fireEvent.error(node);
    expect(img()).toBeNull();
    expect(root()?.querySelector('.scui-image__fallback')).not.toBeNull();
    expect(document.querySelector('[data-scui-role="image-fallback"]')?.textContent).toBe(
      '图纸缺失',
    );
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('没有 fallback 时用 alt 文案', () => {
    render(() => <Image src="/bad.png" alt="设备照片" />);
    const node = img();
    if (node) fireEvent.error(node);
    expect(document.querySelector('[data-scui-role="image-fallback"]')?.textContent).toBe(
      '设备照片',
    );
  });
});
