# Image 图片 · 四种填充方式（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/image/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

fit 直接写进 object-fit（它是参数不是状态，所以不新造 data-*）：cover 裁切铺满、contain 完整留白、fill 拉伸、none 原尺寸。

## 完整源码

```tsx
import type { ImageFit } from 'solid-craft';
import { Image } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '四种填充方式',
  description:
    'fit 直接写进 object-fit（它是参数不是状态，所以不新造 data-*）：cover 裁切铺满、contain 完整留白、fill 拉伸、none 原尺寸。',
};

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><rect width='320' height='180' fill='#dbe7ff'/><rect x='20' y='20' width='120' height='140' rx='12' fill='#7aa2f7'/><circle cx='230' cy='90' r='50' fill='#1c4fd8'/></svg>",
  );

const FITS: ImageFit[] = ['cover', 'contain', 'fill', 'none'];

export default function ImageBasicDemo() {
  return (
    <DemoSection title="160 × 100 容器">
      {FITS.map((fit) => (
        <Image
          src={SRC}
          alt={`填充方式 ${fit}`}
          width={160}
          height={100}
          fit={fit}
          data-testid={`image-fit-${fit}`}
        />
      ))}
    </DemoSection>
  );
}
```

## 相关页面

- [Image 图片 API](../exports/image.md)
- [设计 Token](../design/tokens.md)
