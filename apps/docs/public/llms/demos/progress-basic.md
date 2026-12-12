# Progress 进度 · 线条与状态（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/progress/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

线形进度，四种语义状态共用一个数值出口。

## 完整源码

```tsx
import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '线条与状态',
  description: '线形进度，四种语义状态共用一个数值出口。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="线形进度">
      <Progress percent={35} aria-label="下载进度" />
      <Progress percent={68} status="success" aria-label="完成进度" />
      <Progress percent={24} status="warning" aria-label="等待进度" />
      <Progress percent={90} status="error" aria-label="失败进度" />
    </DemoSection>
  );
}
```

## 相关页面

- [Progress 进度 API](../exports/progress.md)
- [设计 Token](../design/tokens.md)
