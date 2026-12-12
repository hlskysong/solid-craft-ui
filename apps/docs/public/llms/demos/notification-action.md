# Notification 通知 · 操作区（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/notification/demos/action.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

通知可带操作按钮，关闭按钮的无障碍文案可以替换。

## 完整源码

```tsx
import { Notification } from 'solid-craft';
import { Button } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '操作区',
  description: '通知可带操作按钮，关闭按钮的无障碍文案可以替换。',
};

export default function ActionDemo() {
  return (
    <DemoSection title="带操作的通知">
      <Notification
        content="有新的待办"
        description="点击查看分配详情"
        kind="info"
        action={<Button size="small">立即查看</Button>}
        closeLabel="关闭这条通知"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Notification 通知 API](../exports/notification.md)
- [设计 Token](../design/tokens.md)
