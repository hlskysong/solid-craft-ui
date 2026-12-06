import { createSignal } from 'solid-js';
import { RangePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '组合边界',
  description: '同一天终点时间前于起点时对齐起点，跨日反向点击自动交换；半截值不对外发。',
};

export default function BoundaryDemo() {
  const [value, setValue] = createSignal<readonly [string, string]>([
    '2026-03-10T14:00',
    '2026-03-10T09:00',
  ]);

  return (
    <DemoSection title="同日与跨日">
      <RangePicker showTime value={value()} onChange={setValue} aria-label="同日范围" />
      <span>
        当前值：<output data-testid="range-boundary-value">{value().join(' / ')}</output>
      </span>
      <RangePicker
        showTime
        defaultValue={['2026-03-20T10:00', '2026-03-10T09:00']}
        aria-label="跨日范围"
      />
      <span>跨日反向落点会按完整串交换。</span>
    </DemoSection>
  );
}
