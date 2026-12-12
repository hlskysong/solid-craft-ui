/**
 * T5-12 SSR 入口之七：`Segmented`。
 *
 * 服务端输出 radiogroup + 三个原生 radio，选中项由 `defaultValue` 决定，
 * `data-scui-current` 与 `defaultChecked` 必须同源（否则首帧会闪一下）。
 */
import { renderToString } from 'solid-js/web';

import { Segmented } from '../Segmented';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="segmented-page">
      <Segmented
        options={[
          { value: 'day', label: '日' },
          { value: 'week', label: '周' },
          { value: 'month', label: '月' },
        ]}
        defaultValue="week"
        aria-label="统计周期"
      />
    </div>
  ));
}
