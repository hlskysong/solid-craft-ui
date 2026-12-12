# Image 图片 · 点击预览（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/image/demos/preview.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

preview 为真时外层换成可聚焦按钮，点击后由共享浮层原语挂载预览层：ESC、遮罩点击、焦点归还都不重复实现。

## 完整源码

```tsx
import { Image } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '点击预览',
  description:
    'preview 为真时外层换成可聚焦按钮，点击后由共享浮层原语挂载预览层：ESC、遮罩点击、焦点归还都不重复实现。',
};

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='480' height='270'><rect width='480' height='270' fill='#e8f6ef'/><circle cx='140' cy='130' r='70' fill='#0a7a52'/><rect x='260' y='60' width='160' height='140' rx='16' fill='#0f9d6b'/></svg>",
  );

export default function ImagePreviewDemo() {
  return (
    <DemoSection title="点击图片放大">
      <Image src={SRC} alt="矿区平面示意图" width={240} height={135} preview />
    </DemoSection>
  );
}
```

## 相关页面

- [Image 图片 API](../exports/image.md)
- [设计 Token](../design/tokens.md)
