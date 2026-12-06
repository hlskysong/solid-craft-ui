/**
 * T5-09 SSR 入口：时区 + showTime 的服务端骨架。
 *
 * 三个实例覆盖：有效时区 / 另一时区 / 非法名回落。服务端只输出输入框与状态属性，
 * 日历与时间面板仍只在客户端展开时挂载；偏移标签属于弹层内容，SSR 必须缺席。
 * 全程不读系统时间，双次 renderToString 逐字一致。
 */
import { renderToString } from 'solid-js/web';

import { DatePicker } from '../DatePicker';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <DatePicker
        showTime
        value="2026-03-15T09:30"
        timeZone="Asia/Shanghai"
        aria-label="带时区的日期"
      />
      <DatePicker
        showTime
        value="2026-03-15T09:30"
        timeZone="America/New_York"
        aria-label="另一时区"
      />
      <DatePicker showTime value="2026-03-15T09:30" timeZone="Not/AZone" aria-label="无效时区" />
    </div>
  ));
}
