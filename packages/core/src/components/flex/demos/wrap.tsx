import { Flex, Tag } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '换行与行内',
  description: 'wrap 只影响子项换行；inline 让容器按行内块参与外部排版。',
};

export default function Wrap() {
  return (
    <>
      <DemoSection title="换行">
        <Flex wrap gap="small">
          {['一', '二', '三', '四', '五', '六'].map((label) => (
            <Tag>{label}</Tag>
          ))}
        </Flex>
      </DemoSection>
      <DemoSection title="行内容器">
        <span>段前</span>
        <Flex inline justify="center" gap="small">
          <Tag>行内甲</Tag>
          <Tag>行内乙</Tag>
        </Flex>
        <span>段后</span>
      </DemoSection>
    </>
  );
}
