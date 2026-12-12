import { Statistic } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '标题、前缀与后缀',
  description:
    '四块按内容缺席：标题、前缀、数字、后缀。千分位与精度都走 big.js 十进制通道，不受二进制浮点影响。',
};

export default function StatisticBasicDemo() {
  return (
    <>
      <DemoSection title="基础">
        <Statistic title="累计投资额（万元）" value={128456.78} precision={2} />
        <Statistic title="项目数" value={46} suffix="个" />
      </DemoSection>
      <DemoSection title="带前后缀">
        <Statistic title="年度完成率" value={92.5} precision={1} suffix="%" />
        <Statistic title="合同金额" value="1234567.891" precision={2} prefix="¥" />
      </DemoSection>
    </>
  );
}
