# Rate 星级 · 星级选择（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/rate/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

星级选择：点击星级或用方向键调整，当前值实时回显。

## 完整源码

```tsx
import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '星级选择',
  description: '星级选择：点击星级或用方向键调整，当前值实时回显。',
};

export default function BasicDemo() {
  const [value, setValue] = createSignal(3);
  return (
    <DemoSection title="星级选择">
      <Rate value={value()} onChange={setValue} aria-label="星级选择" />
      <p data-testid="rate-value">当前值：{value()}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Rate 星级 API](../exports/rate.md)
- [设计 Token](../design/tokens.md)
