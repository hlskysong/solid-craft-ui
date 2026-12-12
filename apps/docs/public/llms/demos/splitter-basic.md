# Splitter 分栏 · 左右分栏（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/splitter/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。

## 完整源码

```tsx
import { Splitter } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

const PANE = (text: string) => <div style={{ padding: '16px', 'font-size': '14px' }}>{text}</div>;

export const demo = {
  title: '左右分栏',
  description:
    '分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。',
};

const PANELS = [{ content: PANE('左侧：目录树') }, { content: PANE('右侧：详情内容') }];

export default function SplitterBasicDemo() {
  return (
    <DemoSection title="拖拽中间的分隔条">
      <div style={{ width: '560px', height: '200px', border: '1px solid #d9d9d9' }}>
        <Splitter panels={PANELS} />
      </div>
    </DemoSection>
  );
}
```

## 相关页面

- [Splitter 分栏 API](../exports/splitter.md)
- [设计 Token](../design/tokens.md)
