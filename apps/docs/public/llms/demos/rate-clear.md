# Rate 星级 · 受控与清除（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/rate/demos/clear.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

受控与清除：再次点击已选值可清除，受控值变化时面板同步回显。

## 完整源码

```tsx
import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '受控与清除',
  description: '受控与清除：再次点击已选值可清除，受控值变化时面板同步回显。',
};

export default function ClearDemo() {
  const [value, setValue] = createSignal(4);
  return (
    <DemoSection title="受控与清除">
      <Rate value={value()} onChange={setValue} clearable aria-label="可清除星级" />
      <p data-testid="rate-clear-value">当前值：{value()}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Rate 星级 API](../exports/rate.md)
- [设计 Token](../design/tokens.md)
