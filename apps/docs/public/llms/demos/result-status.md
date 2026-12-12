# Result 结果 · 异常状态（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/result/demos/status.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

403、404 与 500 的预设文案按语义给出，无需业务侧再写一份。

## 完整源码

```tsx
import { Result } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '异常状态',
  description: '403、404 与 500 的预设文案按语义给出，无需业务侧再写一份。',
};

export default function StatusDemo() {
  return (
    <DemoSection title="异常结果">
      <Result status="403" />
      <Result status="404" />
      <Result status="500" />
    </DemoSection>
  );
}
```

## 相关页面

- [Result 结果 API](../exports/result.md)
- [设计 Token](../design/tokens.md)
