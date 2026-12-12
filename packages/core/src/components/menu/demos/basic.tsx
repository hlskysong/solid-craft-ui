import { Menu } from 'solid-craft';
import type { MenuItem } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '垂直与展开',
  description: '垂直与展开：点击父项铺平子菜单，选中项高亮并同步无障碍当前态。',
};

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
  { key: 'report', label: '报表' },
];

export default function BasicDemo() {
  const [selected, setSelected] = createSignal('home');
  return (
    <DemoSection title="垂直菜单">
      <Menu items={items} selectedKey={selected()} onSelect={setSelected} aria-label="主菜单" />
      <p data-testid="menu-selected">当前项：{selected()}</p>
    </DemoSection>
  );
}
