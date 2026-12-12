import { List } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '数据驱动的基础列表',
  description:
    '给定 dataSource 与 renderItem 即可；头部与尾部按内容缺席，条目渲染走 Index，数据换引用不会重建整行节点。',
};

const DATA = [
  { id: 'a', name: '维简设备采购计划', owner: '宋桂明', status: '评审中' },
  { id: 'b', name: '年度检修计划', owner: '李凯', status: '已通过' },
  { id: 'c', name: '安全费提取台账', owner: '王芳', status: '草稿' },
];

export default function ListBasicDemo() {
  return (
    <DemoSection title="带头部与尾部">
      <List
        dataSource={DATA}
        header="最近更新的计划"
        footer="共 3 条"
        renderItem={(item) => (
          <>
            <span>{item.name}</span>
            <span>{item.owner}</span>
            <span>{item.status}</span>
          </>
        )}
      />
    </DemoSection>
  );
}
