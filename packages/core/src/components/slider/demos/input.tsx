import { Slider } from 'solid-craft';
import type { SliderValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '数值输入',
  description: '数值输入：开启数值输入后可与拖动联动，取值范围自动夹在上下限内。',
};

export default function InputDemo() {
  const [value, setValue] = createSignal<SliderValue>(45);
  return (
    <DemoSection title="数值联动">
      <Slider
        value={value()}
        onChange={setValue}
        min={5}
        max={95}
        step={5}
        showInput
        aria-label="数值联动"
      />
      <p data-testid="slider-input-value">当前值：{String(value())}</p>
    </DemoSection>
  );
}
