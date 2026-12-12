/**
 * 头像（T5-12）。
 *
 * 图 / 文 / 图标三种承载共用一层根节点，顺序固定：能出图就出图，出不了图按
 * `fallback` → `children` → `icon` → `alt` 首字逐级回退。回退是**结构切换**
 * 而不是给 `<img>` 加状态属性 —— 失败的图片本来就不该留在 DOM 里（读屏会读到
 * 一个永远加载不出来的 `img` 元素）。
 *
 * 失败态一旦成立就保持：`src` 变化不会自动重试。重试需要新的组件实例，
 * 这比「偷偷重试 + 状态闪烁」更可预测（与 Tag 关闭后不复活同口径）。
 */
import { createMemo, createSignal, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { AvatarProps, AvatarShape, AvatarSize } from './types';

const AVATAR_PROPS = [
  'src',
  'alt',
  'fallback',
  'icon',
  'size',
  'shape',
  'onError',
  'children',
  'class',
] as const;

/** `alt` 首字：没有图片也没有文字头像时的兜底，避免只剩一个空圆圈。 */
function firstChar(text: string): string {
  return Array.from(text.trim())[0] ?? '';
}

export function Avatar(props: AvatarProps): JSX.Element {
  const [local, rest] = splitProps(props, AVATAR_PROPS);
  const [failed, setFailed] = createSignal(false);

  const size = (): AvatarSize => local.size ?? 'medium';
  const shape = (): AvatarShape => local.shape ?? 'circle';

  const hasImage = (): boolean => {
    const src = local.src;
    return typeof src === 'string' && src.length > 0 && !failed();
  };

  const fallbackContent = createMemo<JSX.Element>(() => {
    if (local.fallback !== undefined) return local.fallback;
    if (local.children !== undefined) return local.children;
    if (local.icon !== undefined) return local.icon;
    const alt = local.alt;
    return typeof alt === 'string' && alt.length > 0 ? firstChar(alt) : undefined;
  });

  const handleError = (event: Event): void => {
    setFailed(true);
    local.onError?.(event);
  };

  return (
    <span
      {...rest}
      class={classNames(`${CSS_PREFIX}avatar`, local.class)}
      data-scui-role="avatar"
      data-scui-size={size()}
      data-scui-variant={shape()}
    >
      <Show when={hasImage()} fallback={fallbackContent()}>
        <img
          class={`${CSS_PREFIX}avatar__image`}
          data-scui-role="avatar-image"
          src={local.src}
          alt={local.alt ?? ''}
          onError={handleError}
        />
      </Show>
    </span>
  );
}
