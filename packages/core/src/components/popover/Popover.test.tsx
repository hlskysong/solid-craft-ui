/**
 * Popover 单测（T5-11）：触发器 / 受控优先 / 首帧浮层缺席 / 富内容插槽。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Popover } from './Popover';

afterEach(cleanup);

const triggers = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="popover-trigger"]'),
];

describe('Popover T5-11', () => {
  it('触发器由原语包成按钮，首帧无浮层节点', () => {
    render(() => (
      <Popover title="说明" trigger="详情">
        <span>正文</span>
      </Popover>
    ));
    expect(triggers()[0]?.tagName).toBe('BUTTON');
    expect(triggers()[0]?.textContent).toContain('详情');
    expect(document.querySelector('[data-scui-role="popover"]')).toBeNull();
  });

  it('受控打开时标题 / 描述 / 富内容分层输出', () => {
    render(() => (
      <Popover title="标题" description="补充说明" trigger="详情" open>
        <span data-testid="popover-rich">正文</span>
      </Popover>
    ));
    expect(document.querySelector('[data-scui-role="popover-title"]')!.textContent).toBe('标题');
    expect(document.querySelector('[data-scui-role="popover-description"]')!.textContent).toBe(
      '补充说明',
    );
    expect(document.querySelector('[data-testid="popover-rich"]')).toBeTruthy();
  });

  it('受控模式点击只回写，不改内部信号', () => {
    const onOpenChange = vi.fn();
    render(() => <Popover title="标题" trigger="详情" open onOpenChange={onOpenChange} />);
    fireEvent.click(triggers()[0]!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('禁用态透传给原语触发器', () => {
    render(() => <Popover title="标题" trigger="详情" disabled />);
    expect(triggers()[0]).toBeDisabled();
  });
});
