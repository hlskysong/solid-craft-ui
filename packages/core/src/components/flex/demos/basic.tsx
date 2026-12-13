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
