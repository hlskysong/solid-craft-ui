import { TreeSelect } from 'solid-craft';
import type { TreeNode, TreeSelectNode } from 'solid-craft';
import { createSignal, For } from 'solid-js';
import { DemoSection } from '../../demos/shared';

const data: TreeSelectNode[] = [
  { key: 'a', title: '一组' },
  { key: 'b', title: '二组' },
];

const remote: Record<string, TreeNode[]> = {
  a: [
    { key: 'a-1', title: '成员一' },
    { key: 'a-2', title: '成员二' },
  ],
  b: [{ key: 'b-1', title: '成员三' }],
};

export const demo = {
  title: '异步加载',
  description: '展开末端节点时按需取子数据；Tree 的加载态与回调原样透传，面板无第二套加载实现。',
};

export default function AsyncDemo() {
  const [log, setLog] = createSignal<string[]>([]);
  const loadData = async (node: TreeNode): Promise<TreeNode[]> => {
    await Promise.resolve();
    setLog((items) => [...items, `loaded:${node.key}`]);
    return remote[node.key] ?? [];
  };
  return (
    <DemoSection title="异步树选择">
      <TreeSelect data={data} loadData={loadData} placeholder="展开加载" aria-label="异步树选择" />
      <p data-testid="treeselect-async-log">
        <For each={log()}>{(item) => <span>{item} </span>}</For>
      </p>
    </DemoSection>
  );
}
