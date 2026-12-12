# Image 图片 · 加载失败回退（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/image/demos/fallback.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

加载失败后失败的 img 不进 DOM，改渲染 fallback：没有 fallback 时用 alt 文案，再没有就是一个虚线占位框。

## 完整源码

```tsx
import { Image } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '加载失败回退',
  description:
    '加载失败后失败的 img 不进 DOM，改渲染 fallback：没有 fallback 时用 alt 文案，再没有就是一个虚线占位框。',
};

export default function ImageFallbackDemo() {
  return (
    <>
      <DemoSection title="回退到 alt 文案">
        <Image src="/scui-image-not-exist.png" alt="设备铭牌照片" width={160} height={100} />
      </DemoSection>
      <DemoSection title="回退到自定义内容">
        <Image
          src="/scui-image-not-exist.png"
          alt="图纸"
          width={160}
          height={100}
          fallback="图纸缺失"
        />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Image 图片 API](../exports/image.md)
- [设计 Token](../design/tokens.md)
