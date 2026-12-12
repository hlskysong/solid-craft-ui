/**
 * T5-12 SSR 入口之四：`Statistic`。
 *
 * 带千分位的静态文本必须在服务端就成型（客户端 hydrate 后不得变字），
 * 空值占位与自定义 formatter 各一例。
 */
import { renderToString } from 'solid-js/web';

import { Statistic } from '../Statistic';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="statistic-page">
      <Statistic title="累计投资额" value={1234567.891} precision={2} prefix="¥" suffix="万元" />
      <Statistic title="项目数" value={46} />
      <Statistic title="未填报" />
    </div>
  ));
}
