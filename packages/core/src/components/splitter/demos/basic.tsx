import { Splitter } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

const PANE = (text: string) => <div style={{ padding: '16px', 'font-size': '14px' }}>{text}</div>;

export const demo = {
  title: '左右分栏',
  description:
    '分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。',
};

const PANELS = [{ content: PANE('左侧：目录树') }, { content: PANE('右侧：详情内容') }];

export default function SplitterBasicDemo() {
  return (
    <DemoSection title="拖拽中间的分隔条">
      <div style={{ width: '560px', height: '200px', border: '1px solid #d9d9d9' }}>
        <Splitter panels={PANELS} />
      </div>
    </DemoSection>
  );
}
