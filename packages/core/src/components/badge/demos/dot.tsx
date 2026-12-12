import { Badge } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '圆点与零值',
  description:
    'dot 只表达「有新内容」，不看 count；showZero 决定计数为 0 时是否还留一个 0 —— 默认不留，因为没有未读就是没有。',
};

export default function BadgeDotDemo() {
  return (
    <>
      <DemoSection title="圆点形态显示计数">
        <Badge count={3} dot />
        <Badge count={0} dot />
        <Badge dot label="更新" />
      </DemoSection>
      <DemoSection title="计数为 0">
        <Badge count={0} />
        <Badge count={0} showZero />
        <Badge count={0} showZero color="neutral" />
      </DemoSection>
    </>
  );
}
