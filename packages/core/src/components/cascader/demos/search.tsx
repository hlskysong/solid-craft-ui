import { Cascader } from 'solid-craft';
import type { CascaderOption } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const options: CascaderOption[] = [
  {
    key: 'rd',
    title: '研发',
    children: [
      { key: 'fe', title: '前端' },
      { key: 'be', title: '后端' },
      { key: 'qa', title: '测试' },
    ],
  },
  {
    key: 'sj',
    title: '设计',
    children: [
      { key: 'vi', title: '视觉' },
      { key: 'ue', title: '交互' },
    ],
  },
];

export const demo = {
  title: '搜索直达',
  description: '输入标题关键字直接命中节点，结果展示从根到末端的完整路径，点选即回填。',
};

export default function SearchDemo() {
  return (
    <DemoSection title="级联搜索">
      <Cascader options={options} searchable placeholder="搜索部门" aria-label="部门级联搜索" />
    </DemoSection>
  );
}
