import { Statistic } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '精度与千分位',
  description:
    '0.145 保留两位是 0.15 而不是 0.14（二进制浮点会给出 0.14）；分隔符可换，数字串按十进制文本精确解析。',
};

export default function StatisticPrecisionDemo() {
  return (
    <>
      <DemoSection title="四舍五入（half up）">
        <Statistic title="0.145 → 2 位" value={0.145} precision={2} />
        <Statistic title="1.005 → 2 位" value="1.005" precision={2} />
        <Statistic title="2.675 → 2 位" value="2.675" precision={2} />
      </DemoSection>
      <DemoSection title="分隔符">
        <Statistic title="默认" value={9876543.21} precision={2} />
        <Statistic
          title="空格 + 逗号小数"
          value={9876543.21}
          precision={2}
          groupSeparator=" "
          decimalSeparator=","
        />
        <Statistic title="无分隔符" value={9876543} groupSeparator="" />
      </DemoSection>
    </>
  );
}
