import { Popover } from 'solid-craft';
import { Button } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '富内容与操作',
  description: '气泡里可以放按钮等交互节点，关闭出口仍只有原语一条。',
};

export default function RichDemo() {
  return (
    <DemoSection title="带操作的气泡">
      <Popover title="详情" trigger="查看详情">
        <p>关键信息放在这里。</p>
        <Button size="small">知道了</Button>
      </Popover>
    </DemoSection>
  );
}
