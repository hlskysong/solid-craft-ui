# Slider 选择范围 · 数值输入（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/slider/demos/input.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

数值输入：开启数值输入后可与拖动联动，取值范围自动夹在上下限内。

## 完整源码

```tsx
import { Slider } from 'solid-craft';
import type { SliderValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '数值输入',
  description: '数值输入：开启数值输入后可与拖动联动，取值范围自动夹在上下限内。',
};

export default function InputDemo() {
  const [value, setValue] = createSignal<SliderValue>(45);
  return (
    <DemoSection title="数值联动">
      <Slider
        value={value()}
        onChange={setValue}
        min={5}
        max={95}
        step={5}
        showInput
        aria-label="数值联动"
      />
      <p data-testid="slider-input-value">当前值：{String(value())}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Slider 选择范围 API](../exports/slider.md)
- [设计 Token](../design/tokens.md)
