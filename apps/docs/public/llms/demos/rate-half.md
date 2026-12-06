# Rate 星级 · 半星与只读（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/rate/demos/half.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

半星与只读：允许半星时按星的左半边取半档，只读态只展示不提交。

## 完整源码

```tsx
import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '半星与只读',
  description: '半星与只读：允许半星时按星的左半边取半档，只读态只展示不提交。',
};

export default function HalfDemo() {
  const [value, setValue] = createSignal(3.5);
  return (
    <DemoSection title="半星与只读">
      <Rate value={value()} onChange={setValue} allowHalf aria-label="半星选择" />
      <Rate value={3.5} allowHalf readOnly aria-label="只读星级" />
      <p data-testid="rate-half-value">当前值：{value()}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Rate 星级 API](../exports/rate.md)
- [设计 Token](../design/tokens.md)
