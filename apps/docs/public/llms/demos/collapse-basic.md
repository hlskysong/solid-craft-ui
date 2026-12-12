# Collapse 折叠面板 · 多开与默认展开（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/collapse/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

默认允许同时展开多个面板；标题是原生 button，aria-expanded 与 data-scui-expanded 双通道，面板头之间可用方向键移动。

## 完整源码

```tsx
import { Collapse } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '多开与默认展开',
  description:
    '默认允许同时展开多个面板；标题是原生 button，aria-expanded 与 data-scui-expanded 双通道，面板头之间可用方向键移动。',
};

const ITEMS = [
  {
    key: 'profile',
    title: '基本信息',
    content: '项目名称、建设单位、所属矿区分公司与责任人。',
  },
  {
    key: 'budget',
    title: '投资构成',
    content: '设备购置费、安装工程费与其他费用三部分，含本次采购单价与数量。',
  },
  {
    key: 'risk',
    title: '风险提示',
    content: '采购周期与检修窗口存在交叉，需在月度计划里错峰安排。',
  },
];

export default function CollapseBasicDemo() {
  return (
    <DemoSection title="三个面板">
      <Collapse items={ITEMS} defaultValue={['profile']} />
    </DemoSection>
  );
}
```

## 相关页面

- [Collapse 折叠面板 API](../exports/collapse.md)
- [设计 Token](../design/tokens.md)
