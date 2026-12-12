# Popover 气泡 · 基础气泡（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/popover/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

标题、说明与富内容分层，浮层定位与焦点由原语承担。

## 完整源码

```tsx
import { Popover } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础气泡',
  description: '标题、说明与富内容分层，浮层定位与焦点由原语承担。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="说明气泡">
      <Popover title="项目说明" description="标题与说明分别成为无障碍名称与描述" trigger="说明">
        <p>这里放任意富内容。</p>
      </Popover>
    </DemoSection>
  );
}
```

## 相关页面

- [Popover 气泡 API](../exports/popover.md)
- [设计 Token](../design/tokens.md)
