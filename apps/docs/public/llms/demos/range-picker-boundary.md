# DatePicker.RangePicker 日期范围 · 组合边界（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/range-picker/demos/boundary.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

同一天终点时间前于起点时对齐起点，跨日反向点击自动交换；半截值不对外发。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { RangePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '组合边界',
  description: '同一天终点时间前于起点时对齐起点，跨日反向点击自动交换；半截值不对外发。',
};

export default function BoundaryDemo() {
  const [value, setValue] = createSignal<readonly [string, string]>([
    '2026-03-10T14:00',
    '2026-03-10T09:00',
  ]);

  return (
    <DemoSection title="同日与跨日">
      <RangePicker showTime value={value()} onChange={setValue} aria-label="同日范围" />
      <span>
        当前值：<output data-testid="range-boundary-value">{value().join(' / ')}</output>
      </span>
      <RangePicker
        showTime
        defaultValue={['2026-03-20T10:00', '2026-03-10T09:00']}
        aria-label="跨日范围"
      />
      <span>跨日反向落点会按完整串交换。</span>
    </DemoSection>
  );
}
```

## 相关页面

- [DatePicker.RangePicker 日期范围 API](../exports/range-picker.md)
- [设计 Token](../design/tokens.md)
