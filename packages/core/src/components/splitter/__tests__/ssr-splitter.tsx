/**
 * T5-12 SSR 入口之九：`Splitter`。
 *
 * 分隔条在服务端就带齐 `aria-valuenow / -valuemin / -valuemax` 与
 * `aria-orientation`，比例通过根节点的 CSS 变量下发。
 */
import { renderToString } from 'solid-js/web';

import { Splitter } from '../Splitter';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="splitter-page">
      <Splitter panels={[{ content: <div>左侧</div> }, { content: <div>右侧</div> }]} />
      <Splitter
        panels={[{ content: <div>上侧</div> }, { content: <div>下侧</div> }]}
        direction="vertical"
        defaultValue={35}
      />
    </div>
  ));
}
