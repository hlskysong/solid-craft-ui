/**
 * T5-12 SSR 入口之一：`Badge`。
 *
 * 钉住静态骨架：五个徽标里四个有计数节点（`count={0}` 的那个不渲染计数），
 * 圆点形态输出 `data-scui-variant="dot"`，包裹内容与计数节点并存。
 */
import { renderToString } from 'solid-js/web';

import { Badge } from '../Badge';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="badge-page">
      <Badge count={5}>
        <span>消息</span>
      </Badge>
      <Badge count={0} />
      <Badge dot label="更新" />
      <Badge count={120} maxCount={99} color="primary" />
      <Badge count={0} showZero color="neutral" />
    </div>
  ));
}
