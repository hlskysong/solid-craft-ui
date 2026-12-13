# AutoComplete 联想输入 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/auto-complete/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

键入即筛本地候选项；↑ / ↓ 选择、Enter 确认、Esc 收起，未选中也保留已输入文本。

## 完整源码

```tsx
import { AutoComplete } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础用法',
  description: '键入即筛本地候选项；↑ / ↓ 选择、Enter 确认、Esc 收起，未选中也保留已输入文本。',
};

const CITIES = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
  { value: 'ts', label: '唐山' },
  { value: 'bd', label: '保定' },
  { value: 'cd', label: '承德' },
];

export default function AutoCompleteBasicDemo() {
  const [text, setText] = createSignal('');
  return (
    <DemoSection title="基础用法">
      <AutoComplete
        options={CITIES}
        value={text()}
        onChange={setText}
        placeholder="搜索城市"
        aria-label="搜索城市"
      />
      <p data-testid="auto-complete-value">当前文本：{text() || '（空）'}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [AutoComplete 联想输入 API](../exports/auto-complete.md)
- [设计 Token](../design/tokens.md)
