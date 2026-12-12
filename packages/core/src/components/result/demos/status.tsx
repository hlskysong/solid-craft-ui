import { Result } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '异常状态',
  description: '403、404 与 500 的预设文案按语义给出，无需业务侧再写一份。',
};

export default function StatusDemo() {
  return (
    <DemoSection title="异常结果">
      <Result status="403" />
      <Result status="404" />
      <Result status="500" />
    </DemoSection>
  );
}
