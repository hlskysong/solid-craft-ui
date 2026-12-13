# DatePicker.RangePicker 日期范围 · 范围与时区（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/range-picker/demos/zone.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

时区只影响面板偏移显示，不改写两端对外值；切换时区后两端仍是同一本地时间。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { RangePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '范围与时区',
  description: '时区只影响面板偏移显示，不改写两端对外值；切换时区后两端仍是同一本地时间。',
};

export default function ZoneDemo() {
  const [zone, setZone] = createSignal('Asia/Shanghai');
  const [value, setValue] = createSignal<readonly [string, string]>([
    '2026-03-10T09:30',
    '2026-03-12T18:45',
  ]);

  return (
    <DemoSection title="时区切换">
      <RangePicker
        showTime
        value={value()}
        timeZone={zone()}
        onChange={setValue}
        aria-label="带时区的范围"
      />
      <span>
        当前时区：{zone()}；当前值：<output>{value().join(' / ')}</output>
      </span>
      <button type="button" onClick={() => setZone('Asia/Shanghai')}>
        上海
      </button>
      <button type="button" onClick={() => setZone('America/New_York')}>
        另一时区
      </button>
    </DemoSection>
  );
}
```

## 相关页面

- [DatePicker.RangePicker 日期范围 API](../exports/range-picker.md)
- [设计 Token](../design/tokens.md)
