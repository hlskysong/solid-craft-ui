# Breadcrumb 面包屑 · 基础层级（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/breadcrumb/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

基础层级：链接项与末项按序排列，末项标记当前页，分隔符对读屏隐藏。

## 完整源码

```tsx
import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础层级',
  description: '基础层级：链接项与末项按序排列，末项标记当前页，分隔符对读屏隐藏。',
};

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页', href: '/home' },
  { key: 'order', label: '订单', href: '/order' },
  { key: 'detail', label: '详情' },
];

export default function BasicDemo() {
  return (
    <DemoSection title="基础面包屑">
      <Breadcrumb items={items} />
    </DemoSection>
  );
}
```

## 相关页面

- [Breadcrumb 面包屑 API](../exports/breadcrumb.md)
- [设计 Token](../design/tokens.md)
