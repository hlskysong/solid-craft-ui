/**
 * T5-11 SSR 入口：Result 静态骨架。默认 / 异常 / 自定义插槽三张表。
 */
import { renderToString } from 'solid-js/web';

import { Result } from '../Result';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="result-ssr-page">
      <Result data-testid="result-ssr-default" />
      <Result status="404" data-testid="result-ssr-404" />
      <Result status="success" title="已提交" icon={null} data-testid="result-ssr-custom" />
    </div>
  ));
}
