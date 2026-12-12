import { List } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '空态与加载态',
  description: '空态复用 Empty、加载态复用 Spin，两者互斥：加载中不显示空态，空列表不显示转圈。',
};

export default function ListStateDemo() {
  return (
    <>
      <DemoSection title="空列表">
        <List dataSource={[]} header="审批记录" emptyText="还没有审批记录" />
      </DemoSection>
      <DemoSection title="加载中">
        <List dataSource={[]} header="审批记录" loading />
      </DemoSection>
    </>
  );
}
