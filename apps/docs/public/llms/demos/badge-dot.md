# Badge 徽标 · 圆点与零值（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/badge/demos/dot.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

dot 只表达「有新内容」，不看 count；showZero 决定计数为 0 时是否还留一个 0 —— 默认不留，因为没有未读就是没有。

## 完整源码

```tsx
import { Badge } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '圆点与零值',
  description:
    'dot 只表达「有新内容」，不看 count；showZero 决定计数为 0 时是否还留一个 0 —— 默认不留，因为没有未读就是没有。',
};

export default function BadgeDotDemo() {
  return (
    <>
      <DemoSection title="圆点形态显示计数">
        <Badge count={3} dot />
        <Badge count={0} dot />
        <Badge dot label="更新" />
      </DemoSection>
      <DemoSection title="计数为 0">
        <Badge count={0} />
        <Badge count={0} showZero />
        <Badge count={0} showZero color="neutral" />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Badge 徽标 API](../exports/badge.md)
- [设计 Token](../design/tokens.md)
