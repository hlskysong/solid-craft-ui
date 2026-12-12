import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '分段进度',
  description: '等宽分段填充由样式层计算，每段保留自己的填充比例。',
};

export default function StepsDemo() {
  return (
    <DemoSection title="分段进度">
      <Progress percent={20} variant="steps" steps={5} aria-label="分段进度一" />
      <Progress percent={50} variant="steps" steps={5} aria-label="分段进度二" />
      <Progress percent={100} variant="steps" steps={8} status="success" aria-label="分段进度三" />
    </DemoSection>
  );
}
