/**
 * Menu 单测（T5-10）：选中 / 展开 / 键盘导航 / 折叠 / 受控 / 禁用。
 */
import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Menu } from './Menu';
import type { MenuItem } from './types';

afterEach(cleanup);

const items: MenuItem[] = [
  { key: 'home', label: '首页' },
  {
    key: 'system',
    label: '系统',
    children: [
      { key: 'users', label: '用户' },
      { key: 'roles', label: '角色' },
    ],
  },
  { key: 'report', label: '报表', disabled: true },
];

const rows = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="menu-item"]'),
];
const row = (key: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-scui-key="${key}"]`)!;

describe('Menu T5-10', () => {
  it('默认垂直：首项聚焦、选中回写与 aria-current', () => {
    const onSelect = vi.fn();
    render(() => <Menu items={items} onSelect={onSelect} />);
    expect(document.querySelector('[data-scui-role="menu"]')).toHaveAttribute('role', 'menu');
    expect(row('home')).toHaveAttribute('tabindex', '0');
    fireEvent.click(row('home'));
    expect(onSelect).toHaveBeenCalledWith('home');
    expect(row('home')).toHaveAttribute('data-scui-current');
    expect(row('home')).toHaveAttribute('aria-current', 'page');
  });

  it('展开：点击父项铺平子项并同步 aria-expanded', () => {
    render(() => <Menu items={items} />);
    expect(rows()).toHaveLength(3);
    fireEvent.click(row('system'));
    expect(rows()).toHaveLength(5);
    expect(row('system')).toHaveAttribute('aria-expanded', 'true');
    expect(row('users')).toHaveAttribute('data-scui-level', '2');
  });

  it('键盘：方向键跳过禁用项，展开进入首个子项', () => {
    render(() => <Menu items={items} />);
    const menu = document.querySelector<HTMLElement>('[data-scui-role="menu"]')!;
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(row('system')).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(menu, { key: 'ArrowRight' });
    expect(row('users')).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(menu, { key: 'End' });
    expect(row('roles')).toHaveAttribute('tabindex', '0');
  });

  it('折叠：仅落 data 属性，不删节点', () => {
    render(() => <Menu items={items} collapsed />);
    expect(document.querySelector('[data-scui-role="menu-root"]')).toHaveAttribute(
      'data-scui-collapsed',
    );
    expect(rows()).toHaveLength(3);
  });

  it('受控：selectedKey 由外部决定，内部不回弹', () => {
    const onSelect = vi.fn();
    render(() => <Menu items={items} selectedKey="home" onSelect={onSelect} />);
    fireEvent.click(row('report'));
    expect(onSelect).not.toHaveBeenCalled();
    expect(row('home')).toHaveAttribute('data-scui-current');
  });

  it('受控展开：openKeys 驱动子项可见', () => {
    const [openKeys, setOpenKeys] = createSignal(['system']);
    render(() => <Menu items={items} openKeys={openKeys()} onOpenChange={setOpenKeys} />);
    expect(rows()).toHaveLength(5);
    fireEvent.click(row('system'));
    expect(openKeys()).toEqual([]);
    expect(rows()).toHaveLength(3);
  });

  it('水平模式：role=menubar，左右键移动焦点', () => {
    render(() => <Menu items={items} mode="horizontal" />);
    const menu = document.querySelector<HTMLElement>('[data-scui-role="menu"]')!;
    expect(menu).toHaveAttribute('role', 'menubar');
    fireEvent.keyDown(menu, { key: 'ArrowRight' });
    expect(row('system')).toHaveAttribute('tabindex', '0');
  });
});
