import { Rate } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '受控与清除',
  description: '受控与清除：再次点击已选值可清除，受控值变化时面板同步回显。',
};

export default function ClearDemo() {
  const [value, setValue] = createSignal(4);
  return (
    <DemoSection title="受控与清除">
      <Rate value={value()} onChange={setValue} clearable aria-label="可清除星级" />
      <p data-testid="rate-clear-value">当前值：{value()}</p>
    </DemoSection>
  );
}
