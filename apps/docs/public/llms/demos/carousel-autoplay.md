# Carousel 轮播 · 自动播放与隐藏控件（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/carousel/demos/autoplay.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

autoplay 每 4 秒推进一页，鼠标悬停或焦点进入时暂停；系统开启「减少动态效果」时不自动播放。dots / arrows 可单独关闭。

## 完整源码

```tsx
import { Carousel } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自动播放与隐藏控件',
  description:
    'autoplay 每 4 秒推进一页，鼠标悬停或焦点进入时暂停；系统开启「减少动态效果」时不自动播放。dots / arrows 可单独关闭。',
};

const PAGE = (text: string, background: string) => (
  <div
    style={{
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      height: '140px',
      background,
      color: '#fff',
    }}
  >
    {text}
  </div>
);

const ITEMS = [
  { key: 'a', content: PAGE('设备台账', '#1c4fd8') },
  { key: 'b', content: PAGE('检修记录', '#0a7a52') },
  { key: 'c', content: PAGE('费用明细', '#0a6b7a') },
];

export default function CarouselAutoplayDemo() {
  return (
    <>
      <DemoSection title="自动播放">
        <div style={{ width: '420px' }}>
          <Carousel items={ITEMS} autoplay interval={2400} aria-label="自动播放示例" />
        </div>
      </DemoSection>
      <DemoSection title="只要箭头">
        <div style={{ width: '420px' }}>
          <Carousel items={ITEMS} dots={false} aria-label="只要箭头的示例" />
        </div>
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Carousel 轮播 API](../exports/carousel.md)
- [设计 Token](../design/tokens.md)
