# Transfer 穿梭框 · 禁用项与整组禁用（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/transfer/demos/disabled.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

单条禁用项勾不上、也进不了全选；整组禁用让 fieldset 原生失效，按钮一并不可点。

## 完整源码

```tsx
import { Transfer } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '禁用项与整组禁用',
  description: '单条禁用项勾不上、也进不了全选；整组禁用让 fieldset 原生失效，按钮一并不可点。',
};

const DATA = [
  { key: 'yq', title: '一期', description: '已完成' },
  { key: 'eq', title: '二期', description: '已锁定', disabled: true },
  { key: 'sq', title: '三期', description: '可调整' },
  { key: 'sk', title: '四期', description: '可调整' },
];

export default function TransferDisabledDemo() {
  const [value, setValue] = createSignal<readonly string[]>(['sq']);
  return (
    <>
      <DemoSection title="禁用项">
        <Transfer
          data={DATA}
          size="small"
          titles={['可调整', '已归档']}
          value={value()}
          onChange={(next) => setValue(next)}
        />
      </DemoSection>

      <DemoSection title="整组禁用">
        <Transfer data={DATA} disabled defaultValue={['yq']} titles={['只读', '只读']} />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Transfer 穿梭框 API](../exports/transfer.md)
- [设计 Token](../design/tokens.md)
