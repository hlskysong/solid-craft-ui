# Statistic 数值统计 · 自定义格式化与空值（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/statistic/demos/format.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

formatter 给定时完全接管数字文本（只保留前后缀与标题）；没有值时显示两个短横，而不是用 0 冒充「没有数据」。

## 完整源码

```tsx
import { Statistic } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自定义格式化与空值',
  description:
    'formatter 给定时完全接管数字文本（只保留前后缀与标题）；没有值时显示两个短横，而不是用 0 冒充「没有数据」。',
};

export default function StatisticFormatDemo() {
  return (
    <>
      <DemoSection title="自定义 formatter">
        <Statistic
          title="工期"
          value={36}
          formatter={(value) => `${value} 小时 ${Number(value) % 24} 分`}
        />
        <Statistic title="档位" value={3} formatter={(value) => `第 ${value} 档`} />
      </DemoSection>
      <DemoSection title="空值">
        <Statistic title="未填报" />
        <Statistic title="空串" value="" suffix="万元" />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Statistic 数值统计 API](../exports/statistic.md)
- [设计 Token](../design/tokens.md)
