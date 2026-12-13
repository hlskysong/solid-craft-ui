# Flex 弹性布局 · 主轴与交叉轴（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/flex/demos/align.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

justify 决定主轴分布，align 决定交叉轴对齐，两者互不复用属性。

## 完整源码

```tsx
import { Flex, Tag } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '主轴与交叉轴',
  description: 'justify 决定主轴分布，align 决定交叉轴对齐，两者互不复用属性。',
};

export default function Align() {
  return (
    <>
      <DemoSection title="主轴分布">
        <Flex justify="between">
          <Tag>左</Tag>
          <Tag>中</Tag>
          <Tag>右</Tag>
        </Flex>
        <Flex justify="around">
          <Tag>环绕一</Tag>
          <Tag>环绕二</Tag>
        </Flex>
      </DemoSection>
      <DemoSection title="交叉轴对齐">
        <Flex align="center" gap="small">
          <Tag>居中甲</Tag>
          <Tag>居中乙</Tag>
        </Flex>
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Flex 弹性布局 API](../exports/flex.md)
- [设计 Token](../design/tokens.md)
