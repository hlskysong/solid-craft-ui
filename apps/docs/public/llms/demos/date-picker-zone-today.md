# DatePicker 日期选择 · 按时区取今天（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/date-picker/demos/zone-today.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

点今天时按指定时区取当天日期；无效时区名等同未传，控件回落到本地时区。

## 完整源码

```tsx
import { DatePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '按时区取今天',
  description: '点今天时按指定时区取当天日期；无效时区名等同未传，控件回落到本地时区。',
};

export default function ZoneTodayDemo() {
  return (
    <DemoSection title="今天按钮">
      <DatePicker timeZone="Asia/Shanghai" allowClear aria-label="上海今天" />
      <DatePicker timeZone="America/New_York" allowClear aria-label="另一时区今天" />
      <DatePicker timeZone="Not/AZone" allowClear aria-label="无效时区" />
    </DemoSection>
  );
}
```

## 相关页面

- [DatePicker 日期选择 API](../exports/date-picker.md)
- [设计 Token](../design/tokens.md)
