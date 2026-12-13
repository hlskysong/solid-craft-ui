# AutoComplete 联想输入 · 自由文本与清除（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/auto-complete/demos/free.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

onSelect 回显被选中的候选项、allowClear 一键清空、error 态与禁用态落到同一套状态属性上。

## 完整源码

```tsx
import { AutoComplete, type AutoCompleteOption } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自由文本与清除',
  description:
    'onSelect 回显被选中的候选项、allowClear 一键清空、error 态与禁用态落到同一套状态属性上。',
};

const CITIES = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
  { value: 'ts', label: '唐山' },
];

export default function AutoCompleteFreeDemo() {
  const [text, setText] = createSignal('');
  const [picked, setPicked] = createSignal('（未选中建议）');

  return (
    <>
      <DemoSection title="自由文本">
        <AutoComplete
          options={CITIES}
          allowClear
          value={text()}
          onChange={setText}
          onSelect={(option: AutoCompleteOption) => setPicked(option.label ?? option.value)}
          placeholder="可输入任意城市"
          aria-label="自由文本城市"
        />
        <p data-testid="auto-complete-picked">最近选中：{picked()}</p>
      </DemoSection>

      <DemoSection title="校验与禁用">
        <AutoComplete
          options={CITIES}
          status="error"
          placeholder="必填项"
          aria-label="错误态城市"
        />
        <AutoComplete options={CITIES} disabled placeholder="不可编辑" aria-label="禁用城市" />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [AutoComplete 联想输入 API](../exports/auto-complete.md)
- [设计 Token](../design/tokens.md)
