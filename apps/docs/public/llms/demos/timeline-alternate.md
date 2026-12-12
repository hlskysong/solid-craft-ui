# Timeline 时间轴 · 左右交替与自定义节点（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/timeline/demos/alternate.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

mode 为 alternate 时奇数节点镜像到另一侧；dot 传自定义节点，视觉上仍落在轨道轴上，读屏会把它当装饰忽略。

## 完整源码

```tsx
import { Timeline } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '左右交替与自定义节点',
  description:
    'mode 为 alternate 时奇数节点镜像到另一侧；dot 传自定义节点，视觉上仍落在轨道轴上，读屏会把它当装饰忽略。',
};

const DOT = (
  <svg viewBox="0 0 16 16" width="8" height="8" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="currentColor" />
  </svg>
);

const ITEMS = [
  { key: 'a', label: '第 1 天', content: '需求评审', dot: DOT },
  { key: 'b', label: '第 3 天', content: '接口联调', color: 'success' as const },
  { key: 'c', label: '第 5 天', content: '灰度发布', color: 'warning' as const, dot: DOT },
  { key: 'd', label: '第 8 天', content: '全量上线', color: 'primary' as const },
];

export default function TimelineAlternateDemo() {
  return (
    <DemoSection title="交替排列">
      <Timeline items={ITEMS} mode="alternate" />
    </DemoSection>
  );
}
```

## 相关页面

- [Timeline 时间轴 API](../exports/timeline.md)
- [设计 Token](../design/tokens.md)
