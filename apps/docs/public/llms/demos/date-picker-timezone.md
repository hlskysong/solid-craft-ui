# DatePicker 日期选择 · 时区切换（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/date-picker/demos/timezone.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

切换时区只改变面板偏移与今天取样，对外值始终是本地时间。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { DatePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '时区切换',
  description: '切换时区只改变面板偏移与今天取样，对外值始终是本地时间。',
};

export default function TimezoneDemo() {
  const [zone, setZone] = createSignal('Asia/Shanghai');
  const [value, setValue] = createSignal('2026-03-15T09:30');

  return (
    <DemoSection title="时区切换">
      <DatePicker
        showTime
        value={value()}
        timeZone={zone()}
        onChange={setValue}
        aria-label="带时区的日期时间"
      />
      <span>
        当前时区：{zone()}；当前值：<output data-testid="zone-value">{value()}</output>
      </span>
      <button type="button" onClick={() => setZone('Asia/Shanghai')}>
        上海
      </button>
      <button type="button" onClick={() => setZone('America/New_York')}>
        另一时区
      </button>
      <button type="button" onClick={() => setZone('UTC')}>
        标准时
      </button>
    </DemoSection>
  );
}
```

## 相关页面

- [DatePicker 日期选择 API](../exports/date-picker.md)
- [设计 Token](../design/tokens.md)
