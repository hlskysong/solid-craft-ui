/**
 * T5-07 SSR 入口：TreeSelect 静态骨架。
 *
 * 服务端只输出触发器与隐藏字段；树面板经 Portal 在客户端挂载，counts 锁 0。
 */
import { renderToString } from 'solid-js/web';

import { TreeSelect } from '../TreeSelect';
import type { TreeSelectNode } from '../types';

const data: TreeSelectNode[] = [
  {
    key: 'a',
    title: '甲目录',
    children: [{ key: 'a-1', title: '甲一' }],
  },
  { key: 'b', title: '乙目录' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="treeselect-ssr-page">
      <TreeSelect
        data={data}
        value={['a-1']}
        placeholder="请选择"
        aria-label="部门树"
        name="dept"
        data-testid="treeselect-ssr-main"
      />
      <TreeSelect data={data} disabled placeholder="禁用" data-testid="treeselect-ssr-off" />
    </div>
  ));
}
