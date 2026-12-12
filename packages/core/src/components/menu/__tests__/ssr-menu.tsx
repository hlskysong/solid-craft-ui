/**
 * T5-10 SSR 入口：Menu 静态骨架。
 *
 * 服务端输出完整菜单树（含展开子项）、模式 / 折叠状态与焦点首项，
 * 键盘事件处理器不产生额外节点；counts 锁住首帧结构。
 */
import { renderToString } from 'solid-js/web';

import { Menu } from '../Menu';
import type { MenuItem } from '../types';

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

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="menu-ssr-page">
      <Menu items={items} defaultSelectedKey="home" data-testid="menu-ssr-main" />
      <Menu items={items} defaultOpenKeys={['system']} data-testid="menu-ssr-open" />
      <Menu items={items} mode="horizontal" collapsed data-testid="menu-ssr-collapsed" />
    </div>
  ));
}
