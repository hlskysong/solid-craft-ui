import { Statistic } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自定义格式化与空值',
  description:
    'formatter 给定时完全接管数字文本（只保留前后缀与标题）；没有值时显示两个短横，而不是用 0 冒充「没有数据」。',
};

export default function StatisticFormatDemo() {
  return (
    <>
      <DemoSection title="自定义 formatter">
        <Statistic
          title="工期"
          value={36}
          formatter={(value) => `${value} 小时 ${Number(value) % 24} 分`}
        />
        <Statistic title="档位" value={3} formatter={(value) => `第 ${value} 档`} />
      </DemoSection>
      <DemoSection title="空值">
        <Statistic title="未填报" />
        <Statistic title="空串" value="" suffix="万元" />
      </DemoSection>
    </>
  );
}
