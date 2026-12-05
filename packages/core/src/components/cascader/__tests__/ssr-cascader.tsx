/**
 * T5-07 SSR 入口：Cascader 静态骨架。
 *
 * 服务端只输出触发器与隐藏字段；列面板经 Portal 在客户端挂载，counts 锁 0。
 */
import { renderToString } from 'solid-js/web';

import { Cascader } from '../Cascader';
import type { CascaderOption } from '../types';

const options: CascaderOption[] = [
  {
    key: 'a',
    title: '甲目录',
    children: [{ key: 'a-1', title: '甲一' }],
  },
  { key: 'b', title: '乙目录' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="cascader-ssr-page">
      <Cascader
        options={options}
        value={['a', 'a-1']}
        placeholder="请选择"
        aria-label="地区级联"
        name="area"
        data-testid="cascader-ssr-main"
      />
      <Cascader options={options} disabled placeholder="禁用" data-testid="cascader-ssr-off" />
    </div>
  ));
}
