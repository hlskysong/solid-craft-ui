/**
 * T5-11 SSR 入口：Dropdown 触发器静态骨架。菜单经 Portal 只在客户端挂载，
 * 服务端 counts 锁 0，避免把「首帧缺席」误判成「组件没渲染」。
 */
import { renderToString } from 'solid-js/web';

import { Dropdown } from '../Dropdown';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="dropdown-ssr-page">
      <Dropdown items={[{ key: 'a', label: '编辑' }]} data-testid="dropdown-ssr-basic">
        操作
      </Dropdown>
      <Dropdown items={[{ key: 'b', label: '复制' }]} defaultOpen data-testid="dropdown-ssr-open">
        更多
      </Dropdown>
    </div>
  ));
}
