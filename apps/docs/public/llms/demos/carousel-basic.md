# Carousel 轮播 · 三页轮播（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/carousel/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

左右箭头与圆点都是真按钮，容器还接受左右方向键；非当前页 aria-hidden + visibility: hidden，Tab 不会走进被藏起来的页。

## 完整源码

```tsx
import { Carousel } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '三页轮播',
  description:
    '左右箭头与圆点都是真按钮，容器还接受左右方向键；非当前页 aria-hidden + visibility: hidden，Tab 不会走进被藏起来的页。',
};

const PAGE = (text: string, background: string) => (
  <div
    style={{
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      height: '180px',
      background,
      color: '#fff',
      'font-size': '18px',
    }}
  >
    {text}
  </div>
);

const ITEMS = [
  { key: 'p1', content: PAGE('第一步：立项', '#1c4fd8'), label: '立项' },
  { key: 'p2', content: PAGE('第二步：评审', '#0a7a52'), label: '评审' },
  { key: 'p3', content: PAGE('第三步：归档', '#b92d25'), label: '归档' },
];

export default function CarouselBasicDemo() {
  return (
    <DemoSection title="基础轮播">
      <div style={{ width: '480px' }}>
        <Carousel items={ITEMS} aria-label="流程介绍" />
      </div>
    </DemoSection>
  );
}
```

## 相关页面

- [Carousel 轮播 API](../exports/carousel.md)
- [设计 Token](../design/tokens.md)
