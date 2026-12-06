import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '半星与只读',
  description: '半星与只读：允许半星时按星的左半边取半档，只读态只展示不提交。',
};

export default function HalfDemo() {
  const [value, setValue] = createSignal(3.5);
  return (
    <DemoSection title="半星与只读">
      <Rate value={value()} onChange={setValue} allowHalf aria-label="半星选择" />
      <Rate value={3.5} allowHalf readOnly aria-label="只读星级" />
      <p data-testid="rate-half-value">当前值：{value()}</p>
    </DemoSection>
  );
}
