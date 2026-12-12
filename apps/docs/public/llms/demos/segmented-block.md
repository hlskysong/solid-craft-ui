# Segmented 分段控制器 · 撑满与图标（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/segmented/demos/block.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

block 让每段等分父容器宽度；选项可以带图标，图标对读屏隐藏，文本仍是唯一名称。

## 完整源码

```tsx
import { Segmented } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '撑满与图标',
  description: 'block 让每段等分父容器宽度；选项可以带图标，图标对读屏隐藏，文本仍是唯一名称。',
};

const ICON = (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
    <rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.4" />
    <path d="M2 7h12" stroke="currentColor" stroke-width="1.4" />
  </svg>
);

const OPTIONS = [
  { value: 'table', label: '表格', icon: ICON },
  { value: 'chart', label: '图表', icon: ICON },
  { value: 'card', label: '卡片', icon: ICON },
];

export default function SegmentedBlockDemo() {
  return (
    <DemoSection title="等分整行">
      <div style={{ width: '100%' }}>
        <Segmented options={OPTIONS} block defaultValue="table" aria-label="视图切换" />
      </div>
    </DemoSection>
  );
}
```

## 相关页面

- [Segmented 分段控制器 API](../exports/segmented.md)
- [设计 Token](../design/tokens.md)
