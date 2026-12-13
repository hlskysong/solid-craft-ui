# ConfigProvider 全局配置 · 书写方向与 Portal（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/config-provider/demos/direction.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

direction 输出 data-scui-direction，portalContainer 可把浮层挂到指定容器。

## 完整源码

```tsx
import { ConfigProvider, Tag } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '书写方向与 Portal',
  description: 'direction 输出 data-scui-direction，portalContainer 可把浮层挂到指定容器。',
};

export default function Direction() {
  return (
    <>
      <DemoSection title="从左到右">
        <ConfigProvider direction="ltr">
          <Tag>ltr 内容</Tag>
        </ConfigProvider>
      </DemoSection>
      <DemoSection title="从右到左">
        <ConfigProvider direction="rtl" theme="dark">
          <Tag>rtl 内容</Tag>
        </ConfigProvider>
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [ConfigProvider 全局配置 API](../exports/config-provider.md)
- [设计 Token](../design/tokens.md)
