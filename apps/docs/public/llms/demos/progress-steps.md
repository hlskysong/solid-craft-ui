# Progress 进度 · 分段进度（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/progress/demos/steps.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

等宽分段填充由样式层计算，每段保留自己的填充比例。

## 完整源码

```tsx
import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '分段进度',
  description: '等宽分段填充由样式层计算，每段保留自己的填充比例。',
};

export default function StepsDemo() {
  return (
    <DemoSection title="分段进度">
      <Progress percent={20} variant="steps" steps={5} aria-label="分段进度一" />
      <Progress percent={50} variant="steps" steps={5} aria-label="分段进度二" />
      <Progress percent={100} variant="steps" steps={8} status="success" aria-label="分段进度三" />
    </DemoSection>
  );
}
```

## 相关页面

- [Progress 进度 API](../exports/progress.md)
- [设计 Token](../design/tokens.md)
