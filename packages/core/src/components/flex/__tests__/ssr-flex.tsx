/**
 * T5-14 SSR 入口：Flex。
 *
 * 钉住静态骨架：默认态恒输出 orientation / justify / align / size 四属性；
 * wrap 与 inline 是存在即真，关闭时节点上不出现；方向 / 分布 / 对齐取自 props。
 */
import { renderToString } from 'solid-js/web';

import { Flex } from '../Flex';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="flex-page">
      <Flex>
        <span>甲</span>
      </Flex>
      <Flex direction="vertical" justify="between" align="center" wrap>
        <span>乙</span>
      </Flex>
      <Flex inline gap="large">
        <span>丙</span>
      </Flex>
    </div>
  ));
}
