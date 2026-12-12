import { Badge } from 'solid-craft';

import { COLORS, DemoSection } from '../../demos/shared';

export const demo = {
  title: '上限与配色',
  description:
    'count 超过 maxCount 时显示「上限+」，默认上限 99；配色沿用 data-scui-color 的五档取值，与 Button / Tag 同口径。',
};

export default function BadgeOverflowDemo() {
  return (
    <>
      <DemoSection title="超过上限">
        <Badge count={100} />
        <Badge count={1000} maxCount={999} />
        <Badge count={120} maxCount={9} color="primary" />
      </DemoSection>
      <DemoSection title="五档配色">
        {COLORS.map((color) => (
          <Badge count={6} color={color} data-testid={`badge-color-${color}`} />
        ))}
      </DemoSection>
    </>
  );
}
