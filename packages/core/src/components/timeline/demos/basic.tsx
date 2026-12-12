import { Timeline } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '单列时间轴',
  description:
    '语义是原生 ul / li；label 放时间戳，content 放正文，节点配色走 data-scui-color，末项自动收掉连接线。',
};

const ITEMS = [
  { key: 'submit', label: '09:12', content: '提交立项申请' },
  { key: 'review', label: '11:40', content: '部门负责人初审通过', color: 'success' as const },
  {
    key: 'finance',
    label: '14:05',
    content: '财务复核，退回补充预算说明',
    color: 'warning' as const,
  },
];

export default function TimelineBasicDemo() {
  return (
    <DemoSection title="三步审批">
      <Timeline items={ITEMS} />
    </DemoSection>
  );
}
