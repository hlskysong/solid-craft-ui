/**
 * 徽标（T5-12）。
 *
 * 两种用法共用一份 DOM：根节点恒是 `span.scui-badge`，被包裹内容放进
 * `badge__content`，计数节点放进 `badge__count`。浮起定位交给 CSS 的
 * 「内容 + 计数」相邻兄弟选择器，组件层不判断「有没有 children 就得换一套结构」。
 *
 * 计数是否显示是**结构缺席**：为 0 且 `showZero` 为假时计数节点不进 DOM；
 * 圆点形态恒显示（圆点表达「有新内容」，不存在 0 的语义）。
 *
 * 无障碍：计数节点是 `role="status"` 且带 `aria-label`（「未读 5」），
 * 圆点形态同样有文案（「有新内容」），避免出现只有颜色的空节点。
 */
import { type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { BadgeColor, BadgeProps } from './types';

const BADGE_PROPS = [
  'count',
  'dot',
  'maxCount',
  'showZero',
  'color',
  'label',
  'children',
  'class',
] as const;

/** 默认上限与 TDesign 一致：三位数就把宽度撑爆了，`99+` 足够表达「很多」。 */
const DEFAULT_MAX_COUNT = 99;

export function Badge(props: BadgeProps): JSX.Element {
  const [local, rest] = splitProps(props, BADGE_PROPS);

  const color = (): BadgeColor => local.color ?? 'danger';
  const dot = (): boolean => local.dot === true;

  const count = (): number => {
    const raw = local.count;
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : 0;
  };

  const maxCount = (): number => {
    const raw = local.maxCount;
    return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_MAX_COUNT;
  };

  /** 整数比较不产生浮点尾差，所以这里不引 big.js（小数点格式化在 Statistic）。 */
  const text = (): string => (count() > maxCount() ? `${maxCount()}+` : String(count()));

  const visible = (): boolean => {
    if (dot()) return true;
    if (count() !== 0) return true;
    return local.showZero === true;
  };

  const announce = (): string => (dot() ? '有新内容' : `${local.label ?? '未读'} ${text()}`);

  return (
    <span
      {...rest}
      class={classNames(`${CSS_PREFIX}badge`, local.class)}
      data-scui-role="badge"
      data-scui-color={color()}
      data-scui-variant={dot() ? 'dot' : 'count'}
    >
      <Show when={local.children !== undefined}>
        <span class={`${CSS_PREFIX}badge__content`} data-scui-role="badge-content">
          {local.children}
        </span>
      </Show>
      <Show when={visible()}>
        <span
          class={`${CSS_PREFIX}badge__count`}
          data-scui-role="badge-count"
          role="status"
          aria-label={announce()}
        >
          {dot() ? null : text()}
        </span>
      </Show>
    </span>
  );
}
