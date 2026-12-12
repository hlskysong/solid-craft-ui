import { Menu } from 'solid-craft';
import type { MenuItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '内嵌与默认展开',
  description: '内嵌与默认展开：子项就地铺平到菜单树，初始展开的键由外部给定。',
};

const items: MenuItem[] = [
  {
    key: 'order',
    label: '订单',
    children: [
      { key: 'list', label: '列表' },
      { key: 'detail', label: '详情' },
    ],
  },
  { key: 'setting', label: '设置' },
];

export default function InlineDemo() {
  return (
    <DemoSection title="内嵌菜单">
      <Menu items={items} mode="inline" defaultOpenKeys={['order']} aria-label="内嵌菜单" />
    </DemoSection>
  );
}
