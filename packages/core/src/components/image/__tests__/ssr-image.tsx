/**
 * T5-12 SSR 入口之十：`Image`。
 *
 * 两张图：不开预览的是纯展示 `<div>`，开预览的外层是 `<button>`；
 * 预览浮层由 Portal 在客户端挂载，**SSR 零输出**，因此 counts 里没有 preview 节点。
 */
import { renderToString } from 'solid-js/web';

import { Image } from '../Image';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="image-page">
      <Image src="/scui-photo.png" alt="设备照片" width={160} height={100} />
      <Image src="/scui-photo.png" alt="平面示意图" width={240} height={135} preview />
    </div>
  ));
}
