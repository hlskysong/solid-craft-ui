/**
 * T5-12 SSR 入口之三：`Timeline`。
 *
 * 三个节点 + 一个 pending 节点；末项用 `data-scui-last` 收连接线，
 * 服务端与客户端对「谁是最后一项」的判断必须一致。
 */
import { renderToString } from 'solid-js/web';

import { Timeline } from '../Timeline';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="timeline-page">
      <Timeline
        items={[
          { key: 'a', label: '09:12', content: '提交申请' },
          { key: 'b', label: '11:40', content: '初审通过', color: 'success' },
          { key: 'c', label: '14:05', content: '退回补充', color: 'warning' },
        ]}
        pending="等待复核"
      />
    </div>
  ));
}
