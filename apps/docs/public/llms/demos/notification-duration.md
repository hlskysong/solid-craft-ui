# Notification 通知 · 持续时间（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/notification/demos/duration.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

传正数到期自动关闭，零表示常驻；卸载时定时器会被清理。

## 完整源码

```tsx
import { Notification } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '持续时间',
  description: '传正数到期自动关闭，零表示常驻；卸载时定时器会被清理。',
};

export default function DurationDemo() {
  const [shown, setShown] = createSignal(true);
  return (
    <DemoSection title="自动关闭">
      <button type="button" data-testid="notification-reset" onClick={() => setShown(true)}>
        重新显示
      </button>
      {shown() && (
        <Notification
          content="五秒后关闭"
          kind="success"
          duration={5000}
          onClose={() => setShown(false)}
        />
      )}
    </DemoSection>
  );
}
```

## 相关页面

- [Notification 通知 API](../exports/notification.md)
- [设计 Token](../design/tokens.md)
