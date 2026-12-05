import { TreeSelect } from 'solid-craft';
import type { TreeSelectNode, TreeSelectValue } from 'solid-craft';
import { createSignal, For } from 'solid-js';
import { DemoSection } from '../../demos/shared';

const data: TreeSelectNode[] = [
  {
    key: 'g1',
    title: '一组',
    children: [
      { key: 'g1-1', title: '成员一' },
      { key: 'g1-2', title: '成员二' },
      { key: 'g1-3', title: '成员三' },
    ],
  },
  {
    key: 'g2',
    title: '二组',
    children: [{ key: 'g2-1', title: '成员四' }],
  },
];

export const demo = {
  title: '多选与回显',
  description: '勾选框走 Tree 的级联三态，触发器按选中路径回显；面板保持打开便于连续选取。',
};

export default function MultipleDemo() {
  const [value, setValue] = createSignal<TreeSelectValue>(['g1-1']);
  return (
    <DemoSection title="多选树选择">
      <TreeSelect
        data={data}
        value={value()}
        onChange={setValue}
        multiple
        searchable
        defaultExpandedKeys={['g1']}
        clearable
        placeholder="选择成员"
        aria-label="成员多选"
      />
      <p data-testid="treeselect-checked">
        <For each={value()}>{(item) => <span>{item} </span>}</For>
      </p>
    </DemoSection>
  );
}
