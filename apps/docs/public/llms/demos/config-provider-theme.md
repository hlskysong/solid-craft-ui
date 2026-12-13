# ConfigProvider 全局配置 · 主题与密度（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/config-provider/demos/theme.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

theme / density 写到包裹元素的 data-theme 与 data-scui-density；system 仅在客户端跟随系统。

## 完整源码

```tsx
import { Button, Card, ConfigProvider } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '主题与密度',
  description:
    'theme / density 写到包裹元素的 data-theme 与 data-scui-density；system 仅在客户端跟随系统。',
};

export default function Theme() {
  return (
    <>
      <DemoSection title="暗色 + 紧凑">
        <ConfigProvider theme="dark" density="compact">
          <Card title="暗色卡片">
            <Button>紧凑按钮</Button>
          </Card>
        </ConfigProvider>
      </DemoSection>
      <DemoSection title="亮色 + 默认密度">
        <ConfigProvider theme="light" density="default">
          <Card title="亮色卡片">
            <Button>默认按钮</Button>
          </Card>
        </ConfigProvider>
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [ConfigProvider 全局配置 API](../exports/config-provider.md)
- [设计 Token](../design/tokens.md)
