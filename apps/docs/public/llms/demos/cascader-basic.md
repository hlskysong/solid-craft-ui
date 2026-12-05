# Cascader 级联选择 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/cascader/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

逐列展开地区，选中末端回填完整路径；点触发器旁的清除按钮可重置。

## 完整源码

```tsx
import { Cascader } from 'solid-craft';
import type { CascaderOption, CascaderValue, TreeNode } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

const options: CascaderOption[] = [
  {
    key: 'bj',
    title: '北京',
    children: [
      {
        key: 'bj-1',
        title: '一分部',
        children: [
          { key: 'bj-1-1', title: '一组' },
          { key: 'bj-1-2', title: '二组' },
        ],
      },
      { key: 'bj-2', title: '二分部' },
    ],
  },
  {
    key: 'sh',
    title: '上海',
    children: [
      { key: 'sh-1', title: '一组' },
      { key: 'sh-2', title: '二组' },
    ],
  },
];

export const demo = {
  title: '基础用法',
  description: '逐列展开地区，选中末端回填完整路径；点触发器旁的清除按钮可重置。',
};

export default function BasicDemo() {
  const [value, setValue] = createSignal<CascaderValue>([]);
  const [labels, setLabels] = createSignal<string[]>([]);
  return (
    <DemoSection title="级联选择">
      <Cascader
        options={options}
        value={value()}
        onChange={(next, nodes: readonly TreeNode[]) => {
          setValue(next);
          setLabels(nodes.map((node) => node.title));
        }}
        clearable
        placeholder="请选择地区"
        aria-label="地区级联"
      />
      <p data-testid="cascader-value">路径：{labels().join(' / ') || '空'}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [Cascader 级联选择 API](../exports/cascader.md)
- [设计 Token](../design/tokens.md)
