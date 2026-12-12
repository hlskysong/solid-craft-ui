/**
 * 图片（T5-12）。
 *
 * 三件事：铺满容器（`object-fit` 走内联样式，不做 `data-*`）、加载失败换成
 * `fallback`、可选点击预览。预览层**不新建浮层**：Portal / 焦点陷阱 / ESC /
 * 遮罩点击 / 焦点归还全部来自 `primitives/overlay`，组件层只提供视觉属性包。
 *
 * 预览触发器的标签在「图片」与「按钮」之间切换：不开预览时是纯展示 `<span>`
 * （不可聚焦、不进 Tab 序），开预览时才是真 `<button>` —— 不制造无行为的焦点点。
 */
import { createSignal, type JSX, Show, splitProps } from 'solid-js';

import { PrimitiveOverlay } from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { ImageFit, ImageProps } from './types';

const IMAGE_PROPS = [
  'src',
  'alt',
  'width',
  'height',
  'fit',
  'preview',
  'fallback',
  'onError',
  'class',
] as const;

const toCssSize = (value: number | string | undefined): string | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
};

export function Image(props: ImageProps): JSX.Element {
  const [local, rest] = splitProps(props, IMAGE_PROPS);
  const [failed, setFailed] = createSignal(false);
  const [open, setOpen] = createSignal(false);

  const fit = (): ImageFit => local.fit ?? 'cover';
  const alt = (): string => local.alt ?? '';

  const handleError = (event: Event): void => {
    setFailed(true);
    local.onError?.(event);
  };

  const frameStyle = (): JSX.CSSProperties => {
    const style: JSX.CSSProperties = {};
    const width = toCssSize(local.width);
    const height = toCssSize(local.height);
    if (width !== undefined) style.width = width;
    if (height !== undefined) style.height = height;
    return style;
  };

  const imageStyle = (): JSX.CSSProperties => ({ 'object-fit': fit() });

  return (
    <Show
      when={!failed()}
      fallback={
        <div
          {...rest}
          class={classNames(`${CSS_PREFIX}image`, local.class)}
          data-scui-role="image"
          style={frameStyle()}
        >
          <span class={`${CSS_PREFIX}image__fallback`} data-scui-role="image-fallback">
            {local.fallback ?? (alt().length > 0 ? alt() : null)}
          </span>
        </div>
      }
    >
      <div
        {...rest}
        class={classNames(`${CSS_PREFIX}image`, local.class)}
        data-scui-role="image"
        data-scui-open={open() ? '' : undefined}
        style={frameStyle()}
      >
        <Show
          when={local.preview === true}
          fallback={
            <img
              class={`${CSS_PREFIX}image__img`}
              data-scui-role="image-img"
              src={local.src}
              alt={alt()}
              style={imageStyle()}
              onError={handleError}
            />
          }
        >
          <button
            type="button"
            class={`${CSS_PREFIX}image__trigger`}
            data-scui-role="image-trigger"
            aria-label={alt().length > 0 ? `预览：${alt()}` : '预览图片'}
            onClick={() => setOpen(true)}
          >
            <img
              class={`${CSS_PREFIX}image__img`}
              data-scui-role="image-img"
              src={local.src}
              alt={alt()}
              style={imageStyle()}
              onError={handleError}
            />
          </button>
        </Show>

        <PrimitiveOverlay
          open={open()}
          onOpenChange={setOpen}
          title={alt().length > 0 ? alt() : '图片预览'}
          footer={null}
          closeLabel="关闭预览"
          overlayAttributes={{
            class: `${CSS_PREFIX}image__preview-overlay`,
            'data-scui-role': 'image-preview-overlay',
          }}
          contentAttributes={{
            class: `${CSS_PREFIX}image__preview`,
            'data-scui-role': 'image-preview',
          }}
          titleAttributes={{
            class: `${CSS_PREFIX}image__preview-title`,
            'data-scui-role': 'image-preview-title',
          }}
          bodyAttributes={{
            class: `${CSS_PREFIX}image__preview-body`,
            'data-scui-role': 'image-preview-body',
          }}
          closeAttributes={{
            class: `${CSS_PREFIX}image__preview-close`,
            'data-scui-role': 'image-preview-close',
          }}
        >
          <img class={`${CSS_PREFIX}image__preview-img`} src={local.src} alt={alt()} />
        </PrimitiveOverlay>
      </div>
    </Show>
  );
}
