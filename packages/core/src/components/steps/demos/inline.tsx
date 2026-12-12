import { Steps } from 'solid-craft';
import type { StepItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '内联与垂直',
  description: '内联与垂直：紧凑内联排版省去描述与连接线，垂直方向逐行展示流程。',
};

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成', description: '提交结果' },
];

export default function InlineDemo() {
  return (
    <DemoSection title="内联流程条">
      <Steps items={items} current={2} variant="inline" direction="vertical" />
    </DemoSection>
  );
}
