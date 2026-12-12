/**
 * T5-12 SSR 入口之二：`Avatar`。
 *
 * 服务端只输出结构：两张图片头像渲染 `img`，文字头像没有 `img`，
 * 三种尺寸各一个 `data-scui-size` 取值。
 */
import { renderToString } from 'solid-js/web';

import { Avatar } from '../Avatar';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="avatar-page">
      <Avatar src="/scui-avatar.png" alt="张三" />
      <Avatar src="/scui-avatar.png" alt="李四" size="large" shape="square" />
      <Avatar>桂</Avatar>
      <Avatar size="small" icon={<svg viewBox="0 0 16 16" aria-hidden="true" />} />
    </div>
  ));
}
