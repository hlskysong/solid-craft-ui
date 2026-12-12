# Menu 导航菜单 · 内嵌与默认展开（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/menu/demos/inline.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

内嵌与默认展开：子项就地铺平到菜单树，初始展开的键由外部给定。

## 完整源码

```tsx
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
```

## 相关页面

- [Menu 导航菜单 API](../exports/menu.md)
- [设计 Token](../design/tokens.md)
