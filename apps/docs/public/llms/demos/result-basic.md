# Result 结果 · 成功与失败（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/result/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

预设由组件提供，标题与副标题可在业务侧单点覆盖。

## 完整源码

```tsx
import { Result } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '成功与失败',
  description: '预设由组件提供，标题与副标题可在业务侧单点覆盖。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="操作结果">
      <Result status="success" />
      <Result status="error" />
    </DemoSection>
  );
}
```

## 相关页面

- [Result 结果 API](../exports/result.md)
- [设计 Token](../design/tokens.md)
