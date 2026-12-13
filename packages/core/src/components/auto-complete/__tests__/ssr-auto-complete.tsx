/**
 * T5-13 SSR 入口之一：`AutoComplete`。
 *
 * 服务端只输出输入区骨架：输入框（`role="combobox"` + `aria-autocomplete="list"`）
 * 与展开按钮，弹层靠 `useClientReady()` 在 onMount 后才挂 —— counts 因此锁 0。
 * 三个实例分别验「有初始文本 / error 态 / 禁用态」在首帧就写进 DOM。
 */
import { renderToString } from 'solid-js/web';

import { AutoComplete } from '../AutoComplete';

const CITIES = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="auto-complete-ssr-page">
      <AutoComplete
        options={CITIES}
        value="石家庄"
        allowClear
        aria-label="城市联想"
        data-testid="auto-complete-ssr-main"
      />
      <AutoComplete options={CITIES} status="error" placeholder="必填" aria-label="错误态城市" />
      <AutoComplete options={CITIES} disabled aria-label="禁用城市" />
    </div>
  ));
}
