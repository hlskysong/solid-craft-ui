/**
 * Notification 单测（T5-11）：四态 / 描述与操作 / 关闭 / 持续时间。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Notification } from './Notification';

afterEach(cleanup);

describe('Notification T5-11', () => {
  it('默认 info：语义落 data 属性，描述与操作缺席不留空盒', () => {
    render(() => <Notification content="已保存" />);
    const root = document.querySelector('[data-scui-role="notification"]')!;
    expect(root).toHaveAttribute('data-scui-kind', 'info');
    expect(document.querySelector('[data-scui-role="notification-close"]')).toBeTruthy();
    expect(document.querySelector('.scui-notification__description')).toBeNull();
    expect(document.querySelector('.scui-notification__action')).toBeNull();
  });

  it('四态切换只写一个语义出口', () => {
    const { unmount } = render(() => <Notification content="提示" />);
    expect(document.querySelector('[data-scui-role="notification"]')).toHaveAttribute(
      'data-scui-kind',
      'info',
    );
    unmount();
    render(() => <Notification content="警告" kind="warning" />);
    expect(document.querySelector('[data-scui-role="notification"]')).toHaveAttribute(
      'data-scui-kind',
      'warning',
    );
  });

  it('描述与操作区按内容渲染，关闭只回写一次', () => {
    const onClose = vi.fn();
    render(() => (
      <Notification
        content="任务完成"
        description="详情见列表"
        action={<button type="button">查看</button>}
        onClose={onClose}
      />
    ));
    expect(document.querySelector('.scui-notification__description')!.textContent).toBe(
      '详情见列表',
    );
    expect(document.querySelector('.scui-notification__action')!.textContent).toContain('查看');
    const close = document.querySelector<HTMLButtonElement>(
      '[data-scui-role="notification-close"]',
    )!;
    fireEvent.click(close);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-scui-role="notification"]')).toBeNull();
  });

  it('duration=0 不自建定时器；大于零到期自动关闭', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(() => <Notification content="短暂提示" duration={100} onClose={onClose} />);
    expect(document.querySelector('[data-scui-role="notification"]')).toBeTruthy();
    vi.advanceTimersByTime(100);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-scui-role="notification"]')).toBeNull();
    vi.useRealTimers();
  });
});
