# Progress 进度 · 圆形进度（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/progress/demos/circle.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

圆形档用图形路径标记直接使用百分比，描边宽度与外径可调。

## 完整源码

```tsx
import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '圆形进度',
  description: '圆形档用图形路径标记直接使用百分比，描边宽度与外径可调。',
};

export default function CircleDemo() {
  return (
    <DemoSection title="圆形进度">
      <Progress percent={25} variant="circle" size={96} aria-label="圆形进度一" />
      <Progress percent={60} variant="circle" size={96} strokeWidth={12} aria-label="圆形进度二" />
      <Progress
        percent={85}
        variant="circle"
        size={96}
        status="success"
        showInfo={false}
        aria-label="圆形进度三"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Progress 进度 API](../exports/progress.md)
- [设计 Token](../design/tokens.md)
