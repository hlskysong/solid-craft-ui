# Flex 弹性布局 · 基础排列（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/flex/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

横纵两向与三档间距；默认 stretch 交叉轴对齐。

## 完整源码

```tsx
import { Flex, Tag } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础排列',
  description: '横纵两向与三档间距；默认 stretch 交叉轴对齐。',
};

export default function Basic() {
  return (
    <>
      <DemoSection title="横向">
        <Flex gap="small">
          <Tag>甲</Tag>
          <Tag>乙</Tag>
          <Tag>丙</Tag>
        </Flex>
      </DemoSection>
      <DemoSection title="纵向">
        <Flex direction="vertical" gap="large" align="start">
          <Tag color="primary">第一行</Tag>
          <Tag color="success">第二行</Tag>
        </Flex>
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [Flex 弹性布局 API](../exports/flex.md)
- [设计 Token](../design/tokens.md)
