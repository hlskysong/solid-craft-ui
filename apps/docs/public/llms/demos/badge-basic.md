# Badge 徽标 · 包裹与独立两种用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/badge/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

有 children 时徽标浮在内容右上角，没有 children 时是独立徽标；计数节点的无障碍文案是「未读 计数」，圆点形态是「有新内容」。

## 完整源码

```tsx
import { Badge } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '包裹与独立两种用法',
  description:
    '有 children 时徽标浮在内容右上角，没有 children 时是独立徽标；计数节点的无障碍文案是「未读 计数」，圆点形态是「有新内容」。',
};

export default function BadgeBasicDemo() {
  return (
    <>
      <DemoSection title="包裹内容">
        <Badge count={5}>
          <span>消息</span>
        </Badge>
        <Badge count={12} color="primary">
          <span>待办</span>
        </Badge>
        <Badge dot color="success">
          <span>在线</span>
        </Badge>
      </DemoSection>
      <DemoSection title="独立徽标">
        <Badge count={8} />
        <Badge count={99} color="warning" />
        <Badge dot color="danger" />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Badge 徽标 API](../exports/badge.md)
- [设计 Token](../design/tokens.md)
