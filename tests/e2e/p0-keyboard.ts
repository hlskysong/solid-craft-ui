import { demoPath } from './demo-list';

/**
 * T6-02 P0 键盘矩阵：docs/04 §3.1 的 33 个 P0 组件逐条落地。
 *
 * `InputNumber` / `Message` 在 v1.0 清单里并入 `Input` / `App` 宿主（§30.87），
 * 没有独立 slug，但仍是 P0 组件，矩阵里各占一行并显式指向宿主 Demo。
 *
 * 这里只描述「机器能实测」的部分：Tab 可达、真实按键改变状态 / 展开弹层、
 * 关闭后焦点语义正确。读屏实际听读由 humans 签字，清单见 docs/a11y-manual-checklist.md。
 */
export type P0KeyboardCase =
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'static';
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'focus';
      readonly target: string;
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'focus-show';
      readonly target: string;
      readonly expectVisible: string;
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'toggle';
      readonly target: string;
      readonly key: string;
      readonly attr: readonly [string, string];
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'activate';
      readonly target: string;
      readonly key: string;
      readonly expectVisible?: string;
      readonly expectText?: readonly [string, string];
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'type';
      readonly target: string;
      readonly text: string;
      readonly key?: string;
      readonly expectText: readonly [string, string];
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'step';
      readonly target: string;
      readonly key: string;
      readonly times: number;
      readonly expectValue: string;
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'open';
      readonly target: string;
      readonly key: string;
      readonly popup: string;
      readonly closeKey: string;
      readonly note: string;
    }
  | {
      readonly component: string;
      readonly path: string;
      readonly kind: 'url';
      readonly target: string;
      readonly key: string;
      readonly expectUrl: string;
      readonly note: string;
    };

export const P0_KEYBOARD_CASES: readonly P0KeyboardCase[] = [
  {
    component: 'ConfigProvider',
    path: demoPath('config-provider', 'basic'),
    kind: 'focus',
    target: 'button:has-text("子树按钮")',
    note: '子树按钮 Tab 可达；容器本身不抢焦点',
  },
  {
    component: 'App',
    path: demoPath('app', 'context'),
    kind: 'activate',
    target: 'button:has-text("局部成功提示")',
    key: 'Enter',
    expectVisible: '[data-scui-role="message-viewport"] [data-scui-role="message"]',
    note: '局部消息通道 Enter 可达并产出 status 提示',
  },
  {
    component: 'Button',
    path: demoPath('button', 'basic'),
    kind: 'activate',
    target: '[data-testid="keyboard-target"]',
    key: 'Enter',
    expectText: ['[data-testid="keyboard-count"]', '1'],
    note: 'Tab 进入 + Enter 触发；Space 由既有 browser.spec 覆盖',
  },
  {
    component: 'Icon',
    path: demoPath('icon', 'basic'),
    kind: 'static',
    note: '纯图形，SVG aria-hidden，不产生可聚焦节点',
  },
  {
    component: 'Typography',
    path: demoPath('typography', 'basic'),
    kind: 'url',
    target: '[data-testid="keyboard-link"]',
    key: 'Enter',
    expectUrl: 'typography-anchor',
    note: 'Link Tab 可达且 Enter 激活原生锚点',
  },
  {
    component: 'Space',
    path: demoPath('space', 'basic'),
    kind: 'focus',
    target: 'button:has-text("small")',
    note: '布局容器本身不抢焦点，内部按钮仍可 Tab 到达',
  },
  {
    component: 'Divider',
    path: demoPath('divider', 'basic'),
    kind: 'static',
    note: '装饰性分隔线，不产生可聚焦节点',
  },
  {
    component: 'Layout',
    path: demoPath('layout', 'basic'),
    kind: 'toggle',
    target: 'button[aria-label="切换侧边栏"]',
    key: 'Enter',
    attr: ['aria-expanded', 'false'],
    note: '侧栏折叠触发器 Enter 可达，aria-expanded 同步',
  },
  {
    component: 'Grid',
    path: demoPath('grid', 'basic'),
    kind: 'static',
    note: '栅格容器，不产生可聚焦节点',
  },
  {
    component: 'Input',
    path: demoPath('input', 'basic'),
    kind: 'type',
    target: 'input[aria-label="关键词"]',
    text: '主通风机',
    key: 'Enter',
    expectText: ['output:has-text("主通风机")', '主通风机'],
    note: '键入 + Enter 提交 onSearch，读屏需播报输入值',
  },
  {
    component: 'InputNumber',
    path: demoPath('input', 'number-step'),
    kind: 'step',
    target: 'input[aria-label="小数步进"]',
    key: 'ArrowUp',
    times: 3,
    expectValue: '0.3',
    note: '并入 Input 宿主的 P0 子能力；方向键步进读作数值变化',
  },
  {
    component: 'Checkbox',
    path: demoPath('checkbox', 'basic'),
    kind: 'toggle',
    target: 'label.scui-checkbox:has-text("默认未选中") input',
    key: 'Space',
    attr: ['aria-checked', 'true'],
    note: '原生 checkbox 空格切换，aria-checked 两态同步',
  },
  {
    component: 'Radio',
    path: demoPath('radio', 'basic'),
    kind: 'toggle',
    target: 'label.scui-radio:has-text("未选中") input',
    key: 'Space',
    attr: ['aria-checked', 'true'],
    note: '原生 radio 空格选中，组内互斥由浏览器承担',
  },
  {
    component: 'Switch',
    path: demoPath('switch', 'basic'),
    kind: 'toggle',
    target: 'label.scui-switch:has-text("已关闭") input',
    key: 'Space',
    attr: ['aria-checked', 'true'],
    note: 'role=switch 的原生 checkbox，读屏应读作开关',
  },
  {
    component: 'Select',
    path: demoPath('select', 'basic'),
    kind: 'open',
    target: '[data-scui-role="select"] [data-scui-primitive="select-trigger"]',
    key: 'Enter',
    popup: '[data-scui-primitive="select-content"]',
    closeKey: 'Escape',
    note: 'Enter 展开 / Esc 收起，弹层当前项由 Kobalte 读报',
  },
  {
    component: 'Form',
    path: demoPath('form', 'basic'),
    kind: 'activate',
    target: 'form button[type="submit"]',
    key: 'Enter',
    expectText: ['output:has-text("username")', 'username'],
    note: '提交按钮 Enter 可达，校验错误需关联 aria-describedby',
  },
  {
    component: 'DatePicker',
    path: demoPath('date-picker', 'basic'),
    kind: 'open',
    target: '[role="combobox"][aria-label="入职日期（非受控）"]',
    key: 'ArrowDown',
    popup: '[data-scui-role="calendar"]',
    closeKey: 'Escape',
    note: '可编辑 combobox 用方向键展开 / Esc 关闭；Enter 是确认草稿',
  },
  {
    component: 'Upload',
    path: demoPath('upload', 'basic'),
    kind: 'activate',
    target: '[data-scui-role="upload-remove"] >> nth=0',
    key: 'Enter',
    expectText: ['[data-testid="upload-basic-count"]', '当前 1 个文件'],
    note: '文件删除按钮 Enter 可达且有「删除 <文件名>」名称',
  },
  {
    component: 'Table',
    path: demoPath('table', 'crud-list'),
    kind: 'activate',
    target: '[data-testid="crud-create"]',
    key: 'Enter',
    expectVisible: '[data-testid="crud-modal-body"]',
    note: '表操作区按钮 Enter 打开 Modal；行内键盘展开由既有用例覆盖',
  },
  {
    component: 'Pagination',
    path: demoPath('pagination', 'basic'),
    kind: 'activate',
    target: '[data-scui-role="pagination-next"] >> nth=0',
    key: 'Enter',
    expectText: ['[aria-current="page"] >> nth=0', '2'],
    note: '下一页 Enter 可达，aria-current 跟着翻页更新',
  },
  {
    component: 'Card',
    path: demoPath('card', 'basic'),
    kind: 'focus',
    target: 'button:has-text("编辑")',
    note: '操作区按钮 Tab 可达；卡片容器不抢焦点',
  },
  {
    component: 'Tag',
    path: demoPath('tag', 'closable'),
    kind: 'activate',
    target: 'button[aria-label="移除已通过标签"]',
    key: 'Enter',
    expectText: ['[data-testid="tag-close-count"]', '累计关闭 1 次'],
    note: '关闭按钮恒带 aria-label，Enter 只触发一次',
  },
  {
    component: 'Tabs',
    path: demoPath('tabs', 'basic'),
    kind: 'activate',
    target: '[data-scui-role="tabs-tab"] >> nth=0',
    key: 'ArrowRight',
    expectText: ['[data-testid="tabs-active-log"]', 'detail'],
    note: '方向键切页，Home / End 由既有 browser.spec 覆盖',
  },
  {
    component: 'Empty',
    path: demoPath('empty', 'with-action'),
    kind: 'focus',
    target: 'button:has-text("新建计划")',
    note: '空态引导按钮 Tab 可达，插画不抢焦点',
  },
  {
    component: 'Skeleton',
    path: demoPath('skeleton', 'basic'),
    kind: 'static',
    note: '加载占位，aria-hidden，不产生可聚焦节点',
  },
  {
    component: 'Descriptions',
    path: demoPath('descriptions', 'basic'),
    kind: 'focus',
    target: 'button:has-text("编辑")',
    note: '标题操作区 Tab 可达；dl/dt/dd 提供读屏键值语义',
  },
  {
    component: 'Alert',
    path: demoPath('alert', 'closable'),
    kind: 'activate',
    target: '[data-scui-role="alert-close"] >> nth=0',
    key: 'Enter',
    expectText: ['[data-testid="alert-close-count"]', '累计关闭 1 次'],
    note: '关闭按钮 Enter 可达；操作区按钮不新增无障碍语义负担',
  },
  {
    component: 'Message',
    path: demoPath('app', 'basic'),
    kind: 'activate',
    target: 'button:has-text("成功提示")',
    key: 'Enter',
    expectVisible: '[data-scui-role="message-viewport"] [data-scui-role="message"]',
    note: '并入 App 宿主的 P0 子能力；静态通道 Enter 产出 role=status',
  },
  {
    component: 'Modal',
    path: demoPath('modal', 'focus'),
    kind: 'open',
    target: '[data-testid="modal-focus-trigger"]',
    key: 'Enter',
    popup: '[role="dialog"]',
    closeKey: 'Escape',
    note: '焦点陷阱与 Esc 归还焦点由既有 browser.spec 逐条覆盖',
  },
  {
    component: 'Drawer',
    path: demoPath('drawer', 'focus'),
    kind: 'open',
    target: '[data-testid="drawer-focus-trigger"]',
    key: 'Enter',
    popup: '[role="dialog"]',
    closeKey: 'Escape',
    note: '焦点陷阱与 Esc 归还焦点由既有 browser.spec 逐条覆盖',
  },
  {
    component: 'Tooltip',
    path: demoPath('tooltip', 'basic'),
    kind: 'focus-show',
    target: '[data-scui-role="tooltip-trigger"]',
    expectVisible: '[data-scui-role="tooltip"]',
    note: '键盘聚焦即显示提示，不依赖鼠标 hover',
  },
  {
    component: 'Popconfirm',
    path: demoPath('popconfirm', 'basic'),
    kind: 'open',
    target: '[data-scui-role="popconfirm-trigger"]',
    key: 'Enter',
    popup: '[data-scui-role="popconfirm"]',
    closeKey: 'Escape',
    note: '确认气泡 Enter 展开 / Esc 收起并归还焦点',
  },
  {
    component: 'Spin',
    path: demoPath('spin', 'basic'),
    kind: 'static',
    note: '加载指示恒带可读文案，不产生可聚焦节点',
  },
];

/** docs/04 §3.1 冻结口径：33 个 P0 组件，矩阵须逐条在册。 */
export const P0_COMPONENT_TOTAL = 33;
