/**
 * T5-12 SSR 入口之五：`List`。
 *
 * 有数据 / 空列表 / 加载中三态各一例：空态复用 `Empty`、加载态复用 `Spin`，
 * 两者在服务端就必须互斥。
 */
import { renderToString } from 'solid-js/web';

import { List } from '../List';

const DATA = [
  { id: 'a', name: '维简设备采购计划' },
  { id: 'b', name: '年度检修计划' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="list-page">
      <List
        dataSource={DATA}
        header="最近更新"
        footer="共 2 条"
        renderItem={(item) => <span>{item.name}</span>}
      />
      <List dataSource={[]} emptyText="还没有记录" />
      <List dataSource={[]} loading />
    </div>
  ));
}
