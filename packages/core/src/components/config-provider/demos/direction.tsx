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
