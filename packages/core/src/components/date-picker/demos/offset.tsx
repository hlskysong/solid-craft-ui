import { DatePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '偏移显示',
  description: '按当前值显示指定时区的 UTC 偏移，换季偏移自动跟随；时区不参与值的解析。',
};

export default function OffsetDemo() {
  return (
    <DemoSection title="不同时区的同一值">
      <DatePicker
        showTime
        defaultValue="2026-03-15T09:30"
        timeZone="Asia/Shanghai"
        aria-label="上海偏移"
      />
      <DatePicker
        showTime
        defaultValue="2026-03-15T09:30"
        timeZone="America/New_York"
        aria-label="另一时区偏移"
      />
      <DatePicker showTime defaultValue="2026-03-15T09:30" timeZone="UTC" aria-label="标准时偏移" />
      <span>三个控件的值都是 2026-03-15T09:30。</span>
    </DemoSection>
  );
}
