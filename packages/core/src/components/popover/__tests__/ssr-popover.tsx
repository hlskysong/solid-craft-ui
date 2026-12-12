/**
 * T5-11 SSR 入口：Popover 触发器静态骨架。浮层经 Portal 只在客户端挂载，
 * 服务端只输出两个触发器，counts 锁 0。
 */
import { renderToString } from 'solid-js/web';

import { Popover } from '../Popover';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="popover-ssr-page">
      <Popover title="说明" trigger="详情" data-testid="popover-ssr-basic">
        正文
      </Popover>
      <Popover
        title="方向"
        trigger="更多"
        placement="right"
        defaultOpen
        data-testid="popover-ssr-open"
      >
        内容
      </Popover>
    </div>
  ));
}
