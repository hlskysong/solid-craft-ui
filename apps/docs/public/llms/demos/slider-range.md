# Slider 选择范围 · 范围选择（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/slider/demos/range.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

范围选择：双端范围选择，拖动两个端点分别调整下限与上限。

## 完整源码

```tsx
import { Slider } from 'solid-craft';
import type { SliderValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '范围选择',
  description: '范围选择：双端范围选择，拖动两个端点分别调整下限与上限。',
};

export default function RangeDemo() {
  const [value, setValue] = createSignal<[number, number]>([20, 80]);
  return (
    <DemoSection title="双端范围">
      <Slider
        value={value()}
        onChange={(next: SliderValue) => {
          if (Array.isArray(next)) setValue(next);
        }}
        range
        marks={{ 0: '0', 50: '50', 100: '100' }}
        aria-label="范围选择"
      />
      <p data-testid="slider-range-value">
        下限：{value()[0]} / 上限：{value()[1]}
      </p>
    </DemoSection>
  );
}
```

## 相关页面

- [Slider 选择范围 API](../exports/slider.md)
- [设计 Token](../design/tokens.md)
