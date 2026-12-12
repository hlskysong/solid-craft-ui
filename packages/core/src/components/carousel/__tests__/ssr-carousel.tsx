/**
 * T5-12 SSR 入口之八：`Carousel`。
 *
 * 首帧只有第一页可见（其余 `aria-hidden`），`--scui-carousel-index` 初值为 0；
 * 自动播放依赖定时器，服务端不启动，因此不写「页码会推进」这类假判据。
 */
import { renderToString } from 'solid-js/web';

import { Carousel } from '../Carousel';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="carousel-page">
      <Carousel
        items={[
          { key: 'a', content: <div>第一步</div>, label: '立项' },
          { key: 'b', content: <div>第二步</div>, label: '评审' },
          { key: 'c', content: <div>第三步</div>, label: '归档' },
        ]}
        aria-label="流程介绍"
      />
    </div>
  ));
}
