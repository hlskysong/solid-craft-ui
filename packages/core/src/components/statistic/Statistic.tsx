/**
 * 数值统计（T5-12）。
 *
 * 只负责编排：标题 → 前缀 → 数字 → 后缀。数字文本一律走 `format.ts`
 * 的 big.js 通道（四舍五入 + 千分位），除非调用方给了 `formatter`。
 *
 * 不包装 `aria-live`：指标卡通常随页面一起渲染，微妙的实时播报会打断读屏；
 * 需要播报请由业务侧包 `role="status"`。
 */
import { createMemo, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { formatStatisticValue } from './format';
import type { StatisticProps } from './types';

const STATISTIC_PROPS = [
  'title',
  'value',
  'precision',
  'prefix',
  'suffix',
  'formatter',
  'groupSeparator',
  'decimalSeparator',
  'class',
] as const;

export function Statistic(props: StatisticProps): JSX.Element {
  const [local, rest] = splitProps(props, STATISTIC_PROPS);

  const text = createMemo<string>(() => {
    const formatter = local.formatter;
    if (formatter !== undefined) return formatter(local.value ?? '');
    return formatStatisticValue(local.value, {
      precision: local.precision,
      groupSeparator: local.groupSeparator,
      decimalSeparator: local.decimalSeparator,
    });
  });

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}statistic`, local.class)}
      data-scui-role="statistic"
    >
      <Show when={local.title !== undefined}>
        <div class={`${CSS_PREFIX}statistic__title`} data-scui-role="statistic-title">
          {local.title}
        </div>
      </Show>
      <div class={`${CSS_PREFIX}statistic__value`} data-scui-role="statistic-value">
        <Show when={local.prefix !== undefined}>
          <span class={`${CSS_PREFIX}statistic__prefix`} data-scui-role="statistic-prefix">
            {local.prefix}
          </span>
        </Show>
        <span class={`${CSS_PREFIX}statistic__number`} data-scui-role="statistic-number">
          {text()}
        </span>
        <Show when={local.suffix !== undefined}>
          <span class={`${CSS_PREFIX}statistic__suffix`} data-scui-role="statistic-suffix">
            {local.suffix}
          </span>
        </Show>
      </div>
    </div>
  );
}
