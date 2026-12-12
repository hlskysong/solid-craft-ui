import { Progress } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '圆形进度',
  description: '圆形档用图形路径标记直接使用百分比，描边宽度与外径可调。',
};

export default function CircleDemo() {
  return (
    <DemoSection title="圆形进度">
      <Progress percent={25} variant="circle" size={96} aria-label="圆形进度一" />
      <Progress percent={60} variant="circle" size={96} strokeWidth={12} aria-label="圆形进度二" />
      <Progress
        percent={85}
        variant="circle"
        size={96}
        status="success"
        showInfo={false}
        aria-label="圆形进度三"
      />
    </DemoSection>
  );
}
