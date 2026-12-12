# Badge 徽标 · 上限与配色（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/badge/demos/overflow.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

count 超过 maxCount 时显示「上限+」，默认上限 99；配色沿用 data-scui-color 的五档取值，与 Button / Tag 同口径。

## 完整源码

```tsx
import { Badge } from 'solid-craft';

import { COLORS, DemoSection } from '../../demos/shared';

export const demo = {
  title: '上限与配色',
  description:
    'count 超过 maxCount 时显示「上限+」，默认上限 99；配色沿用 data-scui-color 的五档取值，与 Button / Tag 同口径。',
};

export default function BadgeOverflowDemo() {
  return (
    <>
      <DemoSection title="超过上限">
        <Badge count={100} />
        <Badge count={1000} maxCount={999} />
        <Badge count={120} maxCount={9} color="primary" />
      </DemoSection>
      <DemoSection title="五档配色">
        {COLORS.map((color) => (
          <Badge count={6} color={color} data-testid={`badge-color-${color}`} />
        ))}
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Badge 徽标 API](../exports/badge.md)
- [设计 Token](../design/tokens.md)
