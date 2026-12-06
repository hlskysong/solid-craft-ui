/**
 * T5-08 SSR 入口：Rate 静态骨架。
 *
 * 星形是图形路径、不依赖字体；半星靠同宽裁切层表达，服务端首帧即输出填充比例。
 */
import { renderToString } from 'solid-js/web';

import { Rate } from '../Rate';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="rate-ssr-page">
      <Rate value={3} aria-label="星级选择" data-testid="rate-ssr-main" />
      <Rate value={3.5} allowHalf readOnly aria-label="只读星级" data-testid="rate-ssr-half" />
      <Rate value={5} clearable aria-label="可清除星级" data-testid="rate-ssr-clear" />
    </div>
  ));
}
