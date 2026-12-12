# Collapse 折叠面板 · 手风琴、附加区与禁用（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/collapse/demos/accordion.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

accordion 为真时同时只展开一个面板；extra 放计数或状态标记（不能是按钮，会与标题按钮嵌套）；禁用面板的标题按钮原生 disabled。

## 完整源码

```tsx
import { Collapse } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '手风琴、附加区与禁用',
  description:
    'accordion 为真时同时只展开一个面板；extra 放计数或状态标记（不能是按钮，会与标题按钮嵌套）；禁用面板的标题按钮原生 disabled。',
};

const ITEMS = [
  { key: 'a', title: '待审批', extra: '3 条', content: '已提交待部门负责人审批的项目。' },
  { key: 'b', title: '已通过', extra: '12 条', content: '审批通过并锁定清单的项目。' },
  { key: 'c', title: '已归档', extra: '28 条', content: '归档满两年的项目，只能查看。' },
  { key: 'd', title: '系统维护中', content: '维护期间不可展开。', disabled: true },
];

export default function CollapseAccordionDemo() {
  return (
    <DemoSection title="手风琴模式">
      <Collapse items={ITEMS} accordion />
    </DemoSection>
  );
}
```

## 相关页面

- [Collapse 折叠面板 API](../exports/collapse.md)
- [设计 Token](../design/tokens.md)
