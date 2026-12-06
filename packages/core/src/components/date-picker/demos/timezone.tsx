import { createSignal } from 'solid-js';
import { DatePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '时区切换',
  description: '切换时区只改变面板偏移与今天取样，对外值始终是本地时间。',
};

export default function TimezoneDemo() {
  const [zone, setZone] = createSignal('Asia/Shanghai');
  const [value, setValue] = createSignal('2026-03-15T09:30');

  return (
    <DemoSection title="时区切换">
      <DatePicker
        showTime
        value={value()}
        timeZone={zone()}
        onChange={setValue}
        aria-label="带时区的日期时间"
      />
      <span>
        当前时区：{zone()}；当前值：<output data-testid="zone-value">{value()}</output>
      </span>
      <button type="button" onClick={() => setZone('Asia/Shanghai')}>
        上海
      </button>
      <button type="button" onClick={() => setZone('America/New_York')}>
        另一时区
      </button>
      <button type="button" onClick={() => setZone('UTC')}>
        标准时
      </button>
    </DemoSection>
  );
}
