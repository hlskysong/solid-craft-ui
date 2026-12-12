# Notification 通知 · 四种语义（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/notification/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

信息、成功、警告与错误各有独立图形，语义不只靠颜色表达。

## 完整源码

```tsx
import { Notification } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '四种语义',
  description: '信息、成功、警告与错误各有独立图形，语义不只靠颜色表达。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="通知语义">
      <Notification content="系统提示" description="这里是一条说明" />
      <Notification content="保存成功" kind="success" />
      <Notification content="余额不足" kind="warning" />
      <Notification content="提交失败" kind="error" />
    </DemoSection>
  );
}
```

## 相关页面

- [Notification 通知 API](../exports/notification.md)
- [设计 Token](../design/tokens.md)
