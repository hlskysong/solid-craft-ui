import { Slider } from 'solid-craft';
import type { SliderValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '范围选择',
  description: '范围选择：双端范围选择，拖动两个端点分别调整下限与上限。',
};

export default function RangeDemo() {
  const [value, setValue] = createSignal<[number, number]>([20, 80]);
  return (
    <DemoSection title="双端范围">
      <Slider
        value={value()}
        onChange={(next: SliderValue) => {
          if (Array.isArray(next)) setValue(next);
        }}
        range
        marks={{ 0: '0', 50: '50', 100: '100' }}
        aria-label="范围选择"
      />
      <p data-testid="slider-range-value">
        下限：{value()[0]} / 上限：{value()[1]}
      </p>
    </DemoSection>
  );
}
