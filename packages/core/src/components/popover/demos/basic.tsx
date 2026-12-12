import { Popover } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础气泡',
  description: '标题、说明与富内容分层，浮层定位与焦点由原语承担。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="说明气泡">
      <Popover title="项目说明" description="标题与说明分别成为无障碍名称与描述" trigger="说明">
        <p>这里放任意富内容。</p>
      </Popover>
    </DemoSection>
  );
}
