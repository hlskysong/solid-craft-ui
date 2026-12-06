import { createSignal } from 'solid-js';
import { RangePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '范围与时区',
  description: '时区只影响面板偏移显示，不改写两端对外值；切换时区后两端仍是同一本地时间。',
};

export default function ZoneDemo() {
  const [zone, setZone] = createSignal('Asia/Shanghai');
  const [value, setValue] = createSignal<readonly [string, string]>([
    '2026-03-10T09:30',
    '2026-03-12T18:45',
  ]);

  return (
    <DemoSection title="时区切换">
      <RangePicker
        showTime
        value={value()}
        timeZone={zone()}
        onChange={setValue}
        aria-label="带时区的范围"
      />
      <span>
        当前时区：{zone()}；当前值：<output>{value().join(' / ')}</output>
      </span>
      <button type="button" onClick={() => setZone('Asia/Shanghai')}>
        上海
      </button>
      <button type="button" onClick={() => setZone('America/New_York')}>
        另一时区
      </button>
    </DemoSection>
  );
}
