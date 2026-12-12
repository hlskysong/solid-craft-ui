import { Collapse } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '多开与默认展开',
  description:
    '默认允许同时展开多个面板；标题是原生 button，aria-expanded 与 data-scui-expanded 双通道，面板头之间可用方向键移动。',
};

const ITEMS = [
  {
    key: 'profile',
    title: '基本信息',
    content: '项目名称、建设单位、所属矿区分公司与责任人。',
  },
  {
    key: 'budget',
    title: '投资构成',
    content: '设备购置费、安装工程费与其他费用三部分，含本次采购单价与数量。',
  },
  {
    key: 'risk',
    title: '风险提示',
    content: '采购周期与检修窗口存在交叉，需在月度计划里错峰安排。',
  },
];

export default function CollapseBasicDemo() {
  return (
    <DemoSection title="三个面板">
      <Collapse items={ITEMS} defaultValue={['profile']} />
    </DemoSection>
  );
}
