# Timeline 时间轴 · 进行中节点与五档配色（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/timeline/demos/pending.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

pending 在末尾追加一个空心节点表示「还在进行」；五档配色与 Button / Tag 的 data-scui-color 同一套取值。

## 完整源码

```tsx
import { Timeline } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '进行中节点与五档配色',
  description:
    'pending 在末尾追加一个空心节点表示「还在进行」；五档配色与 Button / Tag 的 data-scui-color 同一套取值。',
};

const ITEMS = [
  { key: 'p1', label: '10:00', content: '收到工单', color: 'neutral' as const },
  { key: 'p2', label: '10:20', content: '派单给值班工程师', color: 'primary' as const },
  { key: 'p3', label: '10:45', content: '现场确认，等待配件', color: 'danger' as const },
  { key: 'p4', label: '13:30', content: '配件到货，开始更换', color: 'success' as const },
];

export default function TimelinePendingDemo() {
  return (
    <DemoSection title="处理中">
      <Timeline items={ITEMS} pending="等待验收确认" />
    </DemoSection>
  );
}
```

## 相关页面

- [Timeline 时间轴 API](../exports/timeline.md)
- [设计 Token](../design/tokens.md)
