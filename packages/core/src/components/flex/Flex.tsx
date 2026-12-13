import { splitProps } from 'solid-js';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { FlexProps } from './types';

/**
 * Flex 布局快捷组件：只负责容器排版，不给子项注入 flex 能力。
 *
 * 与 `Space` 的分工：`Space` 是「等距排列 + 可选分隔符」，`Flex` 显式暴露
 * 主轴分布 / 交叉轴对齐 / 换行 / 行内排版，两者都复用 `data-scui-orientation`
 * 与 `data-scui-size`，不另造同义属性。组件层零 JS 算术，全部交给 CSS。
 */
export function Flex(props: FlexProps) {
  const [local] = splitProps(props, [
    'direction',
    'justify',
    'align',
    'wrap',
    'gap',
    'inline',
    'class',
    'children',
  ]);

  return (
    <div
      class={classNames(`${CSS_PREFIX}flex`, local.class)}
      data-scui-orientation={local.direction ?? 'horizontal'}
      data-scui-justify={local.justify ?? 'start'}
      data-scui-align={local.align ?? 'stretch'}
      data-scui-wrap={local.wrap ? 'true' : undefined}
      data-scui-size={local.gap ?? 'medium'}
      data-scui-inline={local.inline ? '' : undefined}
    >
      {local.children}
    </div>
  );
}
