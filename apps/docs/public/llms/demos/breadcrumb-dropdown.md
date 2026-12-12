# Breadcrumb 面包屑 · 下拉切换（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/breadcrumb/demos/dropdown.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

下拉切换：中间项点击展开同级选项，选中后回写文案与当前层级。

## 完整源码

```tsx
import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '下拉切换',
  description: '下拉切换：中间项点击展开同级选项，选中后回写文案与当前层级。',
};

export default function DropdownDemo() {
  const [level, setLevel] = createSignal('列表');
  const items: () => BreadcrumbItem[] = () => [
    { key: 'home', label: '首页' },
    {
      key: 'order',
      label: level(),
      menu: [
        { key: 'list', label: '列表', onSelect: () => setLevel('列表') },
        { key: 'detail', label: '详情', onSelect: () => setLevel('详情') },
      ],
    },
    { key: 'current', label: '当前页' },
  ];
  return (
    <DemoSection title="带下拉的面包屑">
      <Breadcrumb items={items()} />
    </DemoSection>
  );
}
```

## 相关页面

- [Breadcrumb 面包屑 API](../exports/breadcrumb.md)
- [设计 Token](../design/tokens.md)
