/**
 * T5-14 SSR 入口：ConfigProvider。
 *
 * 钉住静态骨架：local 模式输出 wrapper 的 data-theme / data-scui-density /
 * data-scui-direction 三属性，zIndex 走内联 CSS 变量；首帧不访问 document。
 */
import { renderToString } from 'solid-js/web';

import { ConfigProvider } from '../../../config-provider/ConfigProvider';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="config-provider-page">
      <ConfigProvider>
        <span>默认</span>
      </ConfigProvider>
      <ConfigProvider theme="dark" density="compact" zIndexBase={1000}>
        <span>暗色紧凑</span>
      </ConfigProvider>
      <ConfigProvider direction="rtl" theme="dark">
        <span>从右到左</span>
      </ConfigProvider>
    </div>
  ));
}
