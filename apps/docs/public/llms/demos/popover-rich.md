# Popover 气泡 · 富内容与操作（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/popover/demos/rich.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

气泡里可以放按钮等交互节点，关闭出口仍只有原语一条。

## 完整源码

```tsx
import { Popover } from 'solid-craft';
import { Button } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '富内容与操作',
  description: '气泡里可以放按钮等交互节点，关闭出口仍只有原语一条。',
};

export default function RichDemo() {
  return (
    <DemoSection title="带操作的气泡">
      <Popover title="详情" trigger="查看详情">
        <p>关键信息放在这里。</p>
        <Button size="small">知道了</Button>
      </Popover>
    </DemoSection>
  );
}
```

## 相关页面

- [Popover 气泡 API](../exports/popover.md)
- [设计 Token](../design/tokens.md)
