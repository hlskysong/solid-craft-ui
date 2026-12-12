/**
 * T5-11 SSR 入口：Notification 静态骨架。四条通知完整输出，
 * onMount 不在服务端执行，定时器不产生节点。
 */
import { renderToString } from 'solid-js/web';

import { Notification } from '../Notification';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="notification-ssr-page">
      <Notification content="系统提示" data-testid="notification-ssr-info" />
      <Notification
        content="保存成功"
        kind="success"
        description="已写入"
        data-testid="notification-ssr-success"
      />
      <Notification
        content="有新任务"
        kind="warning"
        action={<span>查看</span>}
        data-testid="notification-ssr-action"
      />
    </div>
  ));
}
