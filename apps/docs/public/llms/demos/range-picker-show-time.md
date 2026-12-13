# DatePicker.RangePicker 日期范围 · 范围带时间（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/range-picker/demos/show-time.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

两端同时选时间，日期与时间段共用同一写值出口；值变为完整的本地时间串。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { RangePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '范围带时间',
  description: '两端同时选时间，日期与时间段共用同一写值出口；值变为完整的本地时间串。',
};

export default function ShowTimeDemo() {
  const [value, setValue] = createSignal<readonly [string, string]>([
    '2026-03-10T09:30',
    '2026-03-12T18:45',
  ]);

  return (
    <DemoSection title="日期时间范围">
      <RangePicker showTime value={value()} onChange={setValue} aria-label="会议时间范围" />
      <span>
        当前值：<output data-testid="range-time-value">{value().join(' / ')}</output>
      </span>
      <RangePicker
        showTime
        showSeconds
        hour12
        defaultValue={['2026-03-10T14:05:30', '2026-03-12T18:45:00']}
        aria-label="带秒的范围"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [DatePicker.RangePicker 日期范围 API](../exports/range-picker.md)
- [设计 Token](../design/tokens.md)
