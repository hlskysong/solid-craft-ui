import { Result } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '成功与失败',
  description: '预设由组件提供，标题与副标题可在业务侧单点覆盖。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="操作结果">
      <Result status="success" />
      <Result status="error" />
    </DemoSection>
  );
}
