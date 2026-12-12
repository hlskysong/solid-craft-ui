/**
 * Dropdown 单测（T5-11）：菜单项 / 分割线 / 禁用 / 选中回写 / 受控优先。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Dropdown } from './Dropdown';
import type { DropdownItem } from './types';

afterEach(cleanup);

const items: DropdownItem[] = [
  { key: 'edit', label: '编辑' },
  { key: 'copy', label: '复制', divided: true },
  { key: 'remove', label: '删除', disabled: true },
];

const triggers = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="dropdown-trigger"]'),
];

describe('Dropdown T5-11', () => {
  it('触发器由原语包成按钮，首帧不挂浮层内容', () => {
    render(() => <Dropdown items={items}>更多</Dropdown>);
    expect(triggers()[0]?.tagName).toBe('BUTTON');
    expect(triggers()[0]?.textContent).toContain('更多');
    expect(document.querySelector('[data-scui-role="dropdown-menu"]')).toBeNull();
  });

  it('受控打开时菜单结构完整，含分割线与禁用态', () => {
    render(() => (
      <Dropdown items={items} open>
        更多
      </Dropdown>
    ));
    expect(document.querySelectorAll('[data-scui-role="dropdown-item"]')).toHaveLength(3);
    expect(document.querySelectorAll('[data-scui-role="dropdown-divider"]')).toHaveLength(1);
    const disabled = document.querySelectorAll('[data-scui-role="dropdown-item"]')[2]!;
    expect(disabled).toHaveAttribute('data-scui-disabled');
    expect(disabled).toBeDisabled();
  });

  it('选中回写 key；禁用项不触发', () => {
    const onSelect = vi.fn();
    render(() => (
      <Dropdown items={items} open onSelect={onSelect}>
        更多
      </Dropdown>
    ));
    const buttons = document.querySelectorAll<HTMLButtonElement>(
      '[data-scui-role="dropdown-item"]',
    );
    fireEvent.click(buttons[2]!);
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(buttons[1]!);
    expect(onSelect).toHaveBeenCalledWith('copy');
  });

  it('受控模式不写内部信号，只发 onOpenChange', () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Dropdown items={items} open onOpenChange={onOpenChange}>
        更多
      </Dropdown>
    ));
    fireEvent.click(triggers()[0]!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
