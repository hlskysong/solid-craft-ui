# Steps 流程条 · 可点击与错误态（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/steps/demos/clickable.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

可点击与错误态：点击节点切换当前步，当前节点可标记为失败并高亮。

## 完整源码

```tsx
import { Steps } from 'solid-craft';
import type { StepItem } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '可点击与错误态',
  description: '可点击与错误态：点击节点切换当前步，当前节点可标记为失败并高亮。',
};

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成' },
];

export default function ClickableDemo() {
  const [current, setCurrent] = createSignal(1);
  return (
    <DemoSection title="可点击流程条">
      <Steps items={items} current={current()} status="error" onChange={setCurrent} />
      <p data-testid="steps-current">当前步：{current() + 1}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Steps 流程条 API](../exports/steps.md)
- [设计 Token](../design/tokens.md)
