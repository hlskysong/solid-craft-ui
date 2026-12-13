# ConfigProvider 全局配置 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/config-provider/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

包裹子树注入 locale 与 z-index 基准，子组件用 useConfig 读取。

## 完整源码

```tsx
import { Button, ConfigProvider, Tag, useConfig } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础用法',
  description: '包裹子树注入 locale 与 z-index 基准，子组件用 useConfig 读取。',
};

function ConfigReadout() {
  const config = useConfig();
  return (
    <Tag>
      {config.locale()} / zIndex {config.zIndexBase()}
    </Tag>
  );
}

export default function Basic() {
  return (
    <DemoSection title="注入与读取">
      <ConfigProvider locale="zh-CN" zIndexBase={1000}>
        <ConfigReadout />
        <Button>子树按钮</Button>
      </ConfigProvider>
    </DemoSection>
  );
}
```

## 相关页面

- [ConfigProvider 全局配置 API](../exports/config-provider.md)
- [设计 Token](../design/tokens.md)
