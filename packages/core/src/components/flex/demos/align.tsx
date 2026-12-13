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
