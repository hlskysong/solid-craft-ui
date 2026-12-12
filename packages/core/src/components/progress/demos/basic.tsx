import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '线条与状态',
  description: '线形进度，四种语义状态共用一个数值出口。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="线形进度">
      <Progress percent={35} aria-label="下载进度" />
      <Progress percent={68} status="success" aria-label="完成进度" />
      <Progress percent={24} status="warning" aria-label="等待进度" />
      <Progress percent={90} status="error" aria-label="失败进度" />
    </DemoSection>
  );
}
