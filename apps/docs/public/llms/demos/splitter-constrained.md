# Splitter 分栏 · 最小最大与受控（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/splitter/demos/constrained.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

min / max 同时约束拖拽与键盘：到头后继续按方向键不会越界；传入 value 即受控，组件只发 onChange。

## 完整源码

```tsx
import { Splitter } from 'solid-craft';
import { createSignal } from 'solid-js';

import { DemoSection } from '../../demos/shared';

const PANE = (text: string) => <div style={{ padding: '16px', 'font-size': '14px' }}>{text}</div>;

export const demo = {
  title: '最小最大与受控',
  description:
    'min / max 同时约束拖拽与键盘：到头后继续按方向键不会越界；传入 value 即受控，组件只发 onChange。',
};

const PANELS = [{ content: PANE('侧栏') }, { content: PANE('主区域') }];

export default function SplitterConstrainedDemo() {
  const [ratio, setRatio] = createSignal(30);

  return (
    <DemoSection title={`第一栏 ${ratio()}%（最小 20 / 最大 70）`}>
      <div style={{ width: '520px', height: '180px', border: '1px solid #d9d9d9' }}>
        <Splitter
          panels={PANELS}
          value={ratio()}
          min={20}
          max={70}
          onChange={(next) => setRatio(next)}
        />
      </div>
    </DemoSection>
  );
}
```

## 相关页面

- [Splitter 分栏 API](../exports/splitter.md)
- [设计 Token](../design/tokens.md)
