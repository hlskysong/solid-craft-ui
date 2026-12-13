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
