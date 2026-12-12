import { Popover } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '方向与箭头',
  description: '十二向锚定由原语处理，组件只声明方向并决定是否显示箭头。',
};

export default function PlacementDemo() {
  return (
    <DemoSection title="锚定方向">
      <Popover title="上方" placement="top-start" trigger="向上">
        <span>上方内容</span>
      </Popover>
      <Popover title="右侧" placement="right" arrow={false} trigger="向右">
        <span>右侧内容</span>
      </Popover>
    </DemoSection>
  );
}
