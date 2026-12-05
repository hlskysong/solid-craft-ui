# Cascader 级联选择 · 搜索直达（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/cascader/demos/search.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

输入标题关键字直接命中节点，结果展示从根到末端的完整路径，点选即回填。

## 完整源码

```tsx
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
```

## 相关页面

- [Cascader 级联选择 API](../exports/cascader.md)
- [设计 Token](../design/tokens.md)
