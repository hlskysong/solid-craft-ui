/**
 * T5-09 SSR 入口：RangePicker 带时间的服务端骨架。
 *
 * 三个实例覆盖：完整时间串 / 同日倒挂存量值 / 带时区。服务端只输出两个输入框，
 * 区间高亮、时间面板与偏移标签都在客户端弹层里；不读当前时间，双渲逐字一致。
 */
import { renderToString } from 'solid-js/web';

import { RangePicker } from '../RangePicker';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <RangePicker
        showTime
        value={['2026-03-10T09:30', '2026-03-12T18:45']}
        aria-label="带时间的范围"
      />
      <RangePicker
        showTime
        showSeconds
        value={['2026-03-10T14:00:00', '2026-03-10T09:00:00']}
        aria-label="同日范围"
      />
      <RangePicker
        showTime
        value={['2026-03-10T09:30', '2026-03-12T18:45']}
        timeZone="Asia/Shanghai"
        aria-label="带时区的范围"
      />
    </div>
  ));
}
