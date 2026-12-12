/**
 * T5-12 SSR 入口之六：`Collapse`。
 *
 * 面板头是原生 button，`aria-expanded` 与 `data-scui-expanded` 在服务端同时输出；
 * `defaultValue` 决定首帧哪一块展开。
 */
import { renderToString } from 'solid-js/web';

import { Collapse } from '../Collapse';

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-scui-role="collapse-page">
      <Collapse
        items={[
          { key: 'a', title: '基本信息', content: '项目名称与责任人' },
          { key: 'b', title: '投资构成', content: '设备购置费与安装费', extra: '2 项' },
          { key: 'c', title: '维护中', content: '不可展开', disabled: true },
        ]}
        defaultValue={['a']}
      />
    </div>
  ));
}
