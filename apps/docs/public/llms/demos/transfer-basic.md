# Transfer 穿梭框 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/transfer/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

勾选待选项后按「移到右侧」；已选项可再移回左侧，输出按键顺序不影响结果顺序。

## 完整源码

```tsx
import { Transfer } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础用法',
  description: '勾选待选项后按「移到右侧」；已选项可再移回左侧，输出按键顺序不影响结果顺序。',
};

const DATA = [
  { key: 'a', title: '甲' },
  { key: 'b', title: '乙' },
  { key: 'c', title: '丙' },
  { key: 'd', title: '丁' },
];

export default function TransferBasicDemo() {
  const [value, setValue] = createSignal<readonly string[]>(['c']);
  return (
    <DemoSection title="基础穿梭">
      <Transfer data={DATA} value={value()} onChange={(next) => setValue(next)} />
      <p data-testid="transfer-value">已选：{value().join(' / ') || '（空）'}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Transfer 穿梭框 API](../exports/transfer.md)
- [设计 Token](../design/tokens.md)
