/**
 * T5-11 SSR 入口：Progress 静态骨架。三档全部在服务端输出，
 * 分段档只输出索引变量与段数，局部填充留给样式层。
 */
import { renderToString } from 'solid-js/web';

import { Progress } from '../Progress';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="progress-ssr-page">
      <Progress percent={42} data-testid="progress-ssr-line" />
      <Progress percent={68} variant="circle" status="success" data-testid="progress-ssr-circle" />
      <Progress
        percent={50}
        variant="steps"
        steps={4}
        status="error"
        data-testid="progress-ssr-steps"
      />
    </div>
  ));
}
