/**
 * `Carousel` 单测（T5-12）。
 *
 * 钉住：页渲染与 aria-hidden 互斥、箭头 / 圆点的可访问名称、不循环时首尾禁用、
 * 受控只通知。自动播放的定时器不在这里等真实时间，只验「不进 DOM 也能渲染」。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Carousel } from './Carousel';

afterEach(cleanup);

const slides = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="carousel-slide"]'),
];
const dots = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="carousel-dot"]'),
];

const ITEMS = [
  { key: 'a', content: '第一页', label: '立项' },
  { key: 'b', content: '第二页', label: '评审' },
  { key: 'c', content: '第三页', label: '归档' },
];

describe('Carousel：结构', () => {
  it('渲染全部页，只有当前页可见且不带 aria-hidden', () => {
    render(() => <Carousel items={ITEMS} />);
    expect(slides()).toHaveLength(3);
    expect(slides()[0]?.hasAttribute('aria-hidden')).toBe(false);
    expect(slides()[1]?.getAttribute('aria-hidden')).toBe('true');
    expect(slides()[0]?.hasAttribute('data-scui-current')).toBe(true);
  });

  it('每页有无障碍名称', () => {
    render(() => <Carousel items={ITEMS} />);
    expect(slides()[0]?.getAttribute('aria-label')).toBe('第 1 / 3：立项');
    // 页容器用 section：有可访问名称时隐式 role=region，支持 aria-roledescription。
    expect(slides()[1]?.tagName).toBe('SECTION');
  });

  it('容器带轮播语义与可读名称', () => {
    render(() => <Carousel items={ITEMS} aria-label="流程介绍" />);
    const root = document.querySelector<HTMLElement>('[data-scui-role="carousel"]');
    expect(root?.getAttribute('aria-roledescription')).toBe('轮播');
    expect(root?.getAttribute('aria-label')).toBe('流程介绍');
  });

  it('箭头与圆点默认都在，且都有无障碍名称', () => {
    render(() => <Carousel items={ITEMS} />);
    expect(
      document.querySelector('[data-scui-role="carousel-prev"]')?.getAttribute('aria-label'),
    ).toBe('上一张');
    expect(
      document.querySelector('[data-scui-role="carousel-next"]')?.getAttribute('aria-label'),
    ).toBe('下一张');
    expect(dots()).toHaveLength(3);
    expect(dots()[2]?.getAttribute('aria-label')).toBe('第 3 张');
  });

  it('dots / arrows 可分别关闭', () => {
    render(() => <Carousel items={ITEMS} dots={false} arrows={false} />);
    expect(document.querySelector('[data-scui-role="carousel-dots"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="carousel-prev"]')).toBeNull();
  });
});

describe('Carousel：切换', () => {
  it('点击下一张前进并回绕', () => {
    render(() => <Carousel items={ITEMS} defaultCurrent={2} />);
    const next = document.querySelector<HTMLElement>('[data-scui-role="carousel-next"]');
    if (next) fireEvent.click(next);
    expect(slides()[0]?.hasAttribute('data-scui-current')).toBe(true);
  });

  it('点击圆点跳转', () => {
    const onChange = vi.fn();
    render(() => <Carousel items={ITEMS} onChange={onChange} />);
    const dot = dots()[2];
    if (dot) fireEvent.click(dot);
    expect(onChange).toHaveBeenCalledWith(2);
    expect(slides()[2]?.hasAttribute('data-scui-current')).toBe(true);
  });

  it('不循环时首尾按钮禁用', () => {
    render(() => <Carousel items={ITEMS} loop={false} defaultCurrent={0} />);
    expect(
      (document.querySelector('[data-scui-role="carousel-prev"]') as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (document.querySelector('[data-scui-role="carousel-next"]') as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it('方向键切换', () => {
    render(() => <Carousel items={ITEMS} />);
    const root = document.querySelector<HTMLElement>('[data-scui-role="carousel"]');
    if (root) fireEvent.keyDown(root, { key: 'ArrowRight' });
    expect(slides()[1]?.hasAttribute('data-scui-current')).toBe(true);
    if (root) fireEvent.keyDown(root, { key: 'ArrowLeft' });
    expect(slides()[0]?.hasAttribute('data-scui-current')).toBe(true);
  });

  it('受控时只通知、DOM 跟随回灌值', () => {
    const [current, setCurrent] = createSignal(0);
    render(() => (
      <Carousel items={ITEMS} current={current()} onChange={(index) => setCurrent(index)} />
    ));
    const next = document.querySelector<HTMLElement>('[data-scui-role="carousel-next"]');
    if (next) fireEvent.click(next);
    expect(slides()[1]?.hasAttribute('data-scui-current')).toBe(true);
  });
});
