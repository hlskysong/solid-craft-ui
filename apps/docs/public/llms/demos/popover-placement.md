# Popover 气泡 · 方向与箭头（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/popover/demos/placement.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

十二向锚定由原语处理，组件只声明方向并决定是否显示箭头。

## 完整源码

```tsx
import { Popover } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '方向与箭头',
  description: '十二向锚定由原语处理，组件只声明方向并决定是否显示箭头。',
};

export default function PlacementDemo() {
  return (
    <DemoSection title="锚定方向">
      <Popover title="上方" placement="top-start" trigger="向上">
        <span>上方内容</span>
      </Popover>
      <Popover title="右侧" placement="right" arrow={false} trigger="向右">
        <span>右侧内容</span>
      </Popover>
    </DemoSection>
  );
}
```

## 相关页面

- [Popover 气泡 API](../exports/popover.md)
- [设计 Token](../design/tokens.md)
