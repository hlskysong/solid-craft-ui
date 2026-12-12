# Avatar 头像 · 形状与文字头像（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/avatar/demos/shape.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

形状走 data-scui-variant（circle / square）；没有图片时按 children → icon → alt 首字逐级回退，文字头像常用于人名缩写。

## 完整源码

```tsx
import { Avatar } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '形状与文字头像',
  description:
    '形状走 data-scui-variant（circle / square）；没有图片时按 children → icon → alt 首字逐级回退，文字头像常用于人名缩写。',
};

export default function AvatarShapeDemo() {
  return (
    <>
      <DemoSection title="圆形">
        <Avatar>宋</Avatar>
        <Avatar size="large">桂明</Avatar>
        <Avatar src="" alt="李四" />
      </DemoSection>
      <DemoSection title="方形">
        <Avatar shape="square">SC</Avatar>
        <Avatar shape="square" size="large">
          文档
        </Avatar>
        <Avatar
          shape="square"
          size="small"
          icon={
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
