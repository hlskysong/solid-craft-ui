/**
 * T5-06 SSR 入口：Tree 静态骨架。
 *
 * 服务端输出全量节点（含展开的两层 + 勾选三态），虚拟窗口 / 拖拽落点 /
 * 异步加载都在客户端交互后才出现，counts 锁 0，避免 hydration 首帧多节点。
 */
import { renderToString } from 'solid-js/web';

import { Tree } from '../Tree';
import type { TreeNode } from '../types';

const data: TreeNode[] = [
  {
    key: 'a',
    title: '部门一',
    children: [
      { key: 'a-1', title: '成员一' },
      { key: 'a-2', title: '成员二' },
    ],
  },
  { key: 'b', title: '部门二' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="tree-ssr-page">
      <Tree
        data={data}
        checkable
        draggable
        defaultExpandedKeys={['a']}
        defaultCheckedKeys={['a-1']}
        defaultSelectedKeys={['a']}
        aria-label="部门树"
        data-testid="tree-ssr-main"
      />
      <Tree data={data.slice(0, 1)} aria-label="只读树" data-testid="tree-ssr-readonly" />
    </div>
  ));
}
