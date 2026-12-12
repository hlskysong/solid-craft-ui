# Avatar 头像 · 加载失败回退（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/avatar/demos/fallback.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

图片加载失败后失败的 img 直接离开 DOM，按 fallback → children → icon → alt 首字回退；失败态不会自动重试，换图请换组件实例。

## 完整源码

```tsx
import { Avatar } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '加载失败回退',
  description:
    '图片加载失败后失败的 img 直接离开 DOM，按 fallback → children → icon → alt 首字回退；失败态不会自动重试，换图请换组件实例。',
};

export default function AvatarFallbackDemo() {
  return (
    <>
      <DemoSection title="坏图回退到文字">
        <Avatar src="/scui-not-exist.png" alt="王芳" />
        <Avatar src="/scui-not-exist.png" alt="王芳" fallback="王" size="large" />
      </DemoSection>
      <DemoSection title="坏图回退到图标">
        <Avatar
          src="/scui-not-exist.png"
          alt="未知用户"
          shape="square"
          fallback={
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none">
              <circle cx="8" cy="6" r="3" stroke="currentColor" stroke-width="1.4" />
              <path
                d="M2.5 14c0-2.5 2.5-4 5.5-4s5.5 1.5 5.5 4"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          }
        />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Avatar 头像 API](../exports/avatar.md)
- [设计 Token](../design/tokens.md)
