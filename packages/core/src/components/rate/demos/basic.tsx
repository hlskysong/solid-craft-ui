import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '星级选择',
  description: '星级选择：点击星级或用方向键调整，当前值实时回显。',
};

export default function BasicDemo() {
  const [value, setValue] = createSignal(3);
  return (
    <DemoSection title="星级选择">
      <Rate value={value()} onChange={setValue} aria-label="星级选择" />
      <p data-testid="rate-value">当前值：{value()}</p>
    </DemoSection>
  );
}
