/**
 * T5-08 SSR 入口：Slider 静态骨架。
 *
 * 横条 / 刻度 / 端点全部在服务端输出，指针事件处理器不产生额外节点；
 * 两个端点的 aria-valuenow 与受控值同源，counts 锁住首帧结构。
 */
import { renderToString } from 'solid-js/web';

import { Slider } from '../Slider';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="slider-ssr-page">
      <Slider
        value={30}
        marks={{ 0: '0', 50: '50', 100: '100' }}
        aria-label="单值选择"
        data-testid="slider-ssr-main"
      />
      <Slider value={[20, 80]} range aria-label="范围选择" data-testid="slider-ssr-range" />
      <Slider value={50} disabled aria-label="禁用" data-testid="slider-ssr-off" />
    </div>
  ));
}
