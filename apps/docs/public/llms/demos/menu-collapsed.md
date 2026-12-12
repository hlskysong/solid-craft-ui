# Menu 导航菜单 · 水平与折叠（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/menu/demos/collapsed.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

水平与折叠：水平排列走左右键导航，折叠态收窄文案仅留首字。

## 完整源码

```tsx
import { Menu } from 'solid-craft';
import type { MenuItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '水平与折叠',
  description: '水平与折叠：水平排列走左右键导航，折叠态收窄文案仅留首字。',
};

const items: MenuItem[] = [
  { key: 'home', label: '首页' },
  { key: 'order', label: '订单' },
  { key: 'report', label: '报表' },
  { key: 'setting', label: '设置' },
];

export default function CollapsedDemo() {
  return (
    <DemoSection title="水平菜单">
      <Menu items={items} mode="horizontal" aria-label="水平菜单" />
    </DemoSection>
  );
}
```

## 相关页面

- [Menu 导航菜单 API](../exports/menu.md)
- [设计 Token](../design/tokens.md)
