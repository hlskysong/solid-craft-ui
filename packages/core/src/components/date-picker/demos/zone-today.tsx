import { DatePicker } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '按时区取今天',
  description: '点今天时按指定时区取当天日期；无效时区名等同未传，控件回落到本地时区。',
};

export default function ZoneTodayDemo() {
  return (
    <DemoSection title="今天按钮">
      <DatePicker timeZone="Asia/Shanghai" allowClear aria-label="上海今天" />
      <DatePicker timeZone="America/New_York" allowClear aria-label="另一时区今天" />
      <DatePicker timeZone="Not/AZone" allowClear aria-label="无效时区" />
    </DemoSection>
  );
}
