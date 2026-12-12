import { Splitter } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

const PANE = (text: string) => <div style={{ padding: '16px', 'font-size': '14px' }}>{text}</div>;

export const demo = {
  title: '上下分栏',
  description:
    'direction 为 vertical 时改为上下分栏，分隔条的 aria-orientation 随之变成 horizontal，方向键也跟着换成上下。',
};

const PANELS = [{ content: PANE('上：查询条件') }, { content: PANE('下：结果列表') }];

export default function SplitterVerticalDemo() {
  return (
    <DemoSection title="上下拖拽">
      <div style={{ width: '480px', height: '240px', border: '1px solid #d9d9d9' }}>
        <Splitter panels={PANELS} direction="vertical" defaultValue={35} />
      </div>
    </DemoSection>
  );
}
