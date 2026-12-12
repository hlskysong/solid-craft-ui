/**
 * T5-10 SSR 入口：Steps 静态骨架。
 *
 * 服务端输出完整流程树与推导状态（finish / process / wait / error），
 * 线型 / 内联 / 垂直 / 点击四态全量输出，counts 锁住首帧结构。
 */
import { renderToString } from 'solid-js/web';

import { Steps } from '../Steps';
import type { StepItem } from '../types';

const items: StepItem[] = [
  { key: 'a', title: '填写', description: '填写表单' },
  { key: 'b', title: '确认', description: '确认信息' },
  { key: 'c', title: '完成' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="steps-ssr-page">
      <Steps items={items} current={1} data-testid="steps-ssr-main" />
      <Steps items={items} current={1} status="error" data-testid="steps-ssr-error" />
      <Steps items={items} variant="inline" direction="vertical" data-testid="steps-ssr-inline" />
    </div>
  ));
}
