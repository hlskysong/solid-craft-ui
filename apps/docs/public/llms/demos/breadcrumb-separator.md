# Breadcrumb 面包屑 · 自定义分隔符（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/breadcrumb/demos/separator.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

自定义分隔符：分隔符只做装饰，可换成箭头或斜线，不影响层级语义。

## 完整源码

```tsx
import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自定义分隔符',
  description: '自定义分隔符：分隔符只做装饰，可换成箭头或斜线，不影响层级语义。',
};

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页' },
  { key: 'report', label: '报表' },
  { key: 'detail', label: '详情' },
];

export default function SeparatorDemo() {
  return (
    <DemoSection title="自定义分隔符">
      <Breadcrumb items={items} separator=">" />
    </DemoSection>
  );
}
```

## 相关页面

- [Breadcrumb 面包屑 API](../exports/breadcrumb.md)
- [设计 Token](../design/tokens.md)
