# Segmented 分段控制器 · 三档尺寸（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/segmented/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

语义是单选：根节点 role=radiogroup、每项一个原生 radio，方向键与 Home / End 由原语提供，选中态落 data-scui-current。

## 完整源码

```tsx
import { Segmented } from 'solid-craft';

import { DemoSection, SIZES } from '../../demos/shared';

export const demo = {
  title: '三档尺寸',
  description:
    '语义是单选：根节点 role=radiogroup、每项一个原生 radio，方向键与 Home / End 由原语提供，选中态落 data-scui-current。',
};

const OPTIONS = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
];

export default function SegmentedBasicDemo() {
  return (
    <>
      {SIZES.map((size) => (
        <DemoSection title={size}>
          <Segmented
            options={OPTIONS}
            size={size}
            defaultValue="week"
            aria-label={`统计周期（${size}）`}
            data-testid={`segmented-size-${size}`}
          />
        </DemoSection>
      ))}
    </>
  );
}
```

## 相关页面

- [Segmented 分段控制器 API](../exports/segmented.md)
- [设计 Token](../design/tokens.md)
