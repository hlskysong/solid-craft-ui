import { Steps } from 'solid-craft';
import type { StepItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '线型流程',
  description: '线型流程：前序完成、当前进行、后序等待，节点状态由当前步单点推导。',
};

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成', description: '提交结果' },
];

export default function BasicDemo() {
  return (
    <DemoSection title="线型流程条">
      <Steps items={items} current={1} />
    </DemoSection>
  );
}
