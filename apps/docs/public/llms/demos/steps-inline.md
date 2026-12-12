# Steps 流程条 · 内联与垂直（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/steps/demos/inline.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

内联与垂直：紧凑内联排版省去描述与连接线，垂直方向逐行展示流程。

## 完整源码

```tsx
import { Steps } from 'solid-craft';
import type { StepItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '内联与垂直',
  description: '内联与垂直：紧凑内联排版省去描述与连接线，垂直方向逐行展示流程。',
};

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成', description: '提交结果' },
];

export default function InlineDemo() {
  return (
    <DemoSection title="内联流程条">
      <Steps items={items} current={2} variant="inline" direction="vertical" />
    </DemoSection>
  );
}
```

## 相关页面

- [Steps 流程条 API](../exports/steps.md)
- [设计 Token](../design/tokens.md)
