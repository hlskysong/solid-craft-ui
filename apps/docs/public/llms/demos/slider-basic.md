# Slider 选择范围 · 单值与刻度（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/slider/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

单值与刻度：单值选择支持刻度与键盘步进，方向键调整当前值。

## 完整源码

```tsx
import { Slider } from 'solid-craft';
import type { SliderValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '单值与刻度',
  description: '单值与刻度：单值选择支持刻度与键盘步进，方向键调整当前值。',
};

export default function BasicDemo() {
  const [value, setValue] = createSignal<SliderValue>(30);
  return (
    <DemoSection title="单值选择">
      <Slider
        value={value()}
        onChange={setValue}
        marks={{ 0: '0', 25: '25', 50: '50', 75: '75', 100: '100' }}
        aria-label="单值选择"
      />
      <p data-testid="slider-value">当前值：{String(value())}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Slider 选择范围 API](../exports/slider.md)
- [设计 Token](../design/tokens.md)
