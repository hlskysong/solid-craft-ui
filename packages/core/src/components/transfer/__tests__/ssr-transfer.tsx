/**
 * T5-13 SSR 入口之二：`Transfer`。
 *
 * 两栏都是纯静态结构，服务端全量输出（含禁用项）；只有勾选态与搜索框是交互，
 * 首帧都落在默认值上。三例分别验「有值 / 空右栏 / 整组禁用」。
 */
import { renderToString } from 'solid-js/web';

import { Transfer } from '../Transfer';

const DATA = [
  { key: 'a', title: '一期', description: '已完成' },
  { key: 'b', title: '二期', disabled: true },
  { key: 'c', title: '三期' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="transfer-ssr-page">
      <Transfer
        data={DATA}
        defaultValue={['c']}
        titles={['待选', '已选']}
        data-testid="transfer-ssr-main"
      />
      <Transfer data={DATA} searchable aria-label="可搜索穿梭框" />
      <Transfer data={DATA} disabled defaultValue={['c']} aria-label="禁用穿梭框" />
    </div>
  ));
}
