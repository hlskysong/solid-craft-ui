# Dropdown 下拉菜单 · 锚定方向与箭头（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/dropdown/demos/placement.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

方向交给浮层原语，箭头可关闭；组件层不重复实现定位。

## 完整源码

```tsx
import { Dropdown } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '锚定方向与箭头',
  description: '方向交给浮层原语，箭头可关闭；组件层不重复实现定位。',
};

const items = [
  { key: 'top', label: '顶部' },
  { key: 'bottom', label: '底部' },
];

export default function PlacementDemo() {
  return (
    <DemoSection title="方向与箭头">
      <Dropdown items={items} placement="top-start" data-testid="dropdown-top">
        向上展开
      </Dropdown>
      <Dropdown items={items} placement="bottom-end" arrow={false} data-testid="dropdown-bottom">
        向下展开
      </Dropdown>
    </DemoSection>
  );
}
```

## 相关页面

- [Dropdown 下拉菜单 API](../exports/dropdown.md)
- [设计 Token](../design/tokens.md)
