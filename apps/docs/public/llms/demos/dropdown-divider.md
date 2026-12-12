# Dropdown 下拉菜单 · 分割线与禁用项（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/dropdown/demos/divider.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

分割线按项声明，禁用项保留结构但不参与选中。

## 完整源码

```tsx
import { Dropdown } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '分割线与禁用项',
  description: '分割线按项声明，禁用项保留结构但不参与选中。',
};

const items = [
  { key: 'rename', label: '重命名' },
  { key: 'duplicate', label: '创建副本', divided: true },
  { key: 'archive', label: '归档', disabled: true },
];

export default function DividerDemo() {
  return (
    <DemoSection title="分组菜单">
      <Dropdown items={items} data-testid="dropdown-divider">
        更多
      </Dropdown>
    </DemoSection>
  );
}
```

## 相关页面

- [Dropdown 下拉菜单 API](../exports/dropdown.md)
- [设计 Token](../design/tokens.md)
