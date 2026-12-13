# solid-craft-ui 组件库总览

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`generated/catalog.json` + `packages/core/package.json` + `docs/01~07`；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

SolidJS 企业级中后台组件库 `solid-craft-ui`（主 npm 包 `solid-craft`，兄弟包 `solid-craft-icons` / `solid-craft-tokens`，CSS 前缀 `scui-`）。当前版本 `0.1.0`，公开包 `solid-craft` 共 63 个 exports 子路径、59 个组件页、212 个 Demo。

## 关键约定

- **样式显式引入**：JS 不隐式加载 CSS，需 `import 'solid-craft/styles.css'`（reset 已自动注入，无需再引 `styles/reset.css`），变量统一为 `--scui-*` 前缀。
- **状态由 `data-*` 驱动**：组件不叠加 modifier class，样式按属性选择器命中。
- **双构建 / `"solid"` 条件**：`dist/source/*.jsx` 保留 JSX 供消费方按 SSR / CSR 目标编译，`dist/esm/*.js` 为编译后产物。
- **响应式契约**：Props 可为值或 Accessor，组件内部统一用 `resolveValue()` 读取。
- **无障碍**：语义色按 03 §3.1 的 7 档 WCAG21 对比度在构建期校验，不达标即构建失败。

## 语义色速查

| CSS 变量 | light `$value` | dark `$value` | 分档 |
| --- | --- | --- | --- |
| `--scui-color-text-primary` | `rgba(0, 0, 0, 0.88)` | `rgba(255, 255, 255, 0.85)` | `text` |
| `--scui-color-text-secondary` | `rgba(0, 0, 0, 0.65)` | `rgba(255, 255, 255, 0.65)` | `text` |
| `--scui-color-text-tertiary` | `rgba(0, 0, 0, 0.55)` | `rgba(255, 255, 255, 0.55)` | `text` |
| `--scui-color-text-inverse` | `#ffffff` | `#1f1f1f` | `text` |
| `--scui-color-text-disabled` | `rgba(0, 0, 0, 0.25)` | `rgba(255, 255, 255, 0.25)` | `disabled` |
| `--scui-color-bg-surface` | `#ffffff` | `#1f1f1f` | `background` |
| `--scui-color-bg-subtle` | `#f5f5f5` | `#262626` | `background` |
| `--scui-color-border-default` | `#f0f0f0` | `#303030` | `decorative` |
| `--scui-color-border-strong` | `#949494` | `#8a8a8a` | `control` |
| `--scui-color-primary` | `{color.palette.blue.6}` | `{color.palette.blue.6}` | `text` |
| `--scui-color-success` | `{color.palette.green.6}` | `{color.palette.green.6}` | `text` |
| `--scui-color-warning` | `{color.palette.amber.6}` | `{color.palette.amber.6}` | `text` |
| `--scui-color-danger` | `{color.palette.red.6}` | `{color.palette.red.6}` | `text` |
| `--scui-color-focus-ring` | `{color.palette.blue.6}` | `{color.palette.blue.6}` | `control` |

带 `{...}` 的值是 DTCG alias 引用，由 style-dictionary 在构建期解析为 CSS `var(--scui-color-palette-*)`。

## 组件与子路径

| 组件 | 子路径 | 说明 |
| --- | --- | --- |
| [Button 按钮](exports/button.md) | `solid-craft/button` | 触发操作的主控件，支持变体、语义色、尺寸、形状、加载与图标。 |
| [Icon 图标](exports/icon.md) | `solid-craft/icon` | 语义色与尺寸统一的图标容器，装饰性图标自动对读屏隐藏。 |
| [Typography 排版](exports/typography.md) | `solid-craft/typography` | Title / Text / Paragraph / Link 的层级、修饰与语义色。 |
| [Space 间距](exports/space.md) | `solid-craft/space` | 水平 / 垂直排列、间距档位、分隔与换行。 |
| [Divider 分割线](exports/divider.md) | `solid-craft/divider` | 水平 / 垂直分割，支持虚线与带文字。 |
| [Layout 布局](exports/layout.md) | `solid-craft/layout` | Header / Sider / Content / Footer 页面骨架与可折叠侧边栏。 |
| [Grid 栅格](exports/grid.md) | `solid-craft/grid` | 24 栅格 Row / Col、间距、偏移与响应式断点。 |
| [Input 输入框](exports/input.md) | `solid-craft/input` | 单行 / 多行 / 数字输入，前后缀、清除、密码显隐、回车搜索、自动高度、字数统计与步进精度。 |
| [Checkbox 多选框](exports/checkbox.md) | `solid-craft/checkbox` | 单选 / 半选 / 多选框组，支持选项数组、整组禁用、排列方向与全选联动。 |
| [Radio 单选框](exports/radio.md) | `solid-craft/radio` | 单选框组与独立单选，支持选项数组、整组尺寸、排列方向与字段值驱动。 |
| [Switch 开关](exports/switch.md) | `solid-craft/switch` | 带开关语义的二态控件，支持三档尺寸、受控值与原生键盘切换。 |
| [App 全局反馈](exports/app.md) | `solid-craft/app` | Message / Notification 的上下文宿主与静态 API，脱离组件树亦可调用，错误提示可被 Form 复用。 |
| [Select 选择器](exports/select.md) | `solid-craft/select` | 单选下拉，支持本地搜索、清除、空态与加载态；键盘与弹层定位由原语承担，SSR 只输出触发器静态骨架。 |
| [Form 表单](exports/form.md) | `solid-craft/form` | 表单引擎与字段壳：受控值、六类校验规则、三种布局、错误滚动与 label 三件套，SSR 输出完整静态骨架。 |
| [DatePicker 日期选择](exports/date-picker.md) | `solid-craft/date-picker` | 单选日期：min / max / disabledDate、自定义格式、中文 locale 与键盘导航；支持时区偏移显示与按时区取今天，日期运算走 @internationalized/date，SSR 不取当前时间。 |
| [DatePicker.RangePicker 日期范围](exports/range-picker.md) | `solid-craft/range-picker` | 规范名 DatePicker.RangePicker（docs/04 §10 的子组件记法），实现走独立子路径 solid-craft/range-picker；双输入框日期区间支持悬停预览、反向归一化、键盘落点、showTime 与时区偏移。 |
| [TimePicker 时间选择](exports/time-picker.md) | `solid-craft/time-picker` | 独立时间选择：时 / 分 / 秒列、12 / 24 小时制、min·max 与 disabledTime 禁用；值为 24 小时制 HH:mm，也可由 DatePicker showTime 复用同一面板。 |
| [Table 表格](exports/table.md) | `solid-craft/table` | 数据表格：列配置、排序筛选、行选择、客户端 / 服务端分页与空 / 加载态；直接组合 Pagination / Empty / Spin，onChange 一次给出三参完整快照，SSR 输出完整静态骨架。 |
| [Pagination 分页](exports/pagination.md) | `solid-craft/pagination` | 页码、每页条数、快速跳转三段式；总页数变化时当前页自动收敛不越界，受控与非受控同口径，窄屏换行不横向溢出。 |
| [Empty 空状态](exports/empty.md) | `solid-craft/empty` | 插画 + 描述 + 可选操作区；内置插画随主题取 currentColor，image 传 null 可退化为纯文字空状态。 |
| [Skeleton 骨架屏](exports/skeleton.md) | `solid-craft/skeleton` | text / card / table / button / avatar 五种形状；行块高直接引用正文行高与按钮、表格的尺寸 token，骨架与真实内容同高，切换不抖动。 |
| [Spin 加载中](exports/spin.md) | `solid-craft/spin` | 独立转圈与包裹遮罩两种形态；delay 延迟显示避免短请求闪烁，遮罩用 color-mix 适配深浅主题，转圈恒带可读文案。 |
| [Modal 对话框](exports/modal.md) | `solid-craft/modal` | 受控打开与外部按钮驱动；异步确认期间防重复提交并拦截 ESC / 遮罩关闭；焦点陷阱与关闭后焦点归还触发元素，SSR 只输出静态骨架。 |
| [Drawer 抽屉](exports/drawer.md) | `solid-craft/drawer` | 与 Modal 共用同一份浮层原语；left / right / top / bottom 四方向贴边，三档尺寸与显式宽高按方向归一，焦点陷阱与键盘行为不重复实现，SSR 只输出静态骨架。 |
| [Alert 警告提示](exports/alert.md) | `solid-craft/alert` | 页内常驻反馈条：四种语义类型、标题与描述、可关闭、右侧操作区；操作区可直接调用 T2-06 的全局 message 通道，SSR 只输出静态骨架。 |
| [Tooltip 文字提示](exports/tooltip.md) | `solid-craft/tooltip` | 锚定浮层：十二向定位与翻转、打开/关闭延迟、可选箭头；ESC 与焦点归还沿用锚定原语，不重复实现第二套契约，SSR 只输出触发按钮。 |
| [Popconfirm 气泡确认](exports/popconfirm.md) | `solid-craft/popconfirm` | 锚定确认气泡：onOk 返回 Promise 期间进入 pending 并拦截全部关闭入口，resolve 后关闭、reject 可重试；与 Modal 共用同一套异步协议。 |
| [Card 卡片](exports/card.md) | `solid-craft/card` | 标题 / 操作区 / 封面 / 正文四块结构，按内容缺席不留空盒子；加载态复用 data-scui-loading 并直接组合 Skeleton，切换前后不抖动，SSR 全量输出静态骨架。 |
| [Tag 标签](exports/tag.md) | `solid-craft/tag` | 五档配色沿用 Button 的 data-scui-color，四形态对齐 TDesign 的 data-scui-variant（dark / light / outline / light-outline）；边框复用存在即真的 data-scui-bordered；可关闭按钮恒带无障碍文案，非受控关闭与 Alert 同口径。 |
| [Tabs 标签页](exports/tabs.md) | `solid-craft/tabs` | 线型 / 卡片两档走 data-scui-variant；键盘导航、焦点与 tablist 语义全部由 Kobalte 原语承担，组件层零重复实现；content 惰性工厂让懒加载真的推迟节点创建。 |
| [Descriptions 详情列表](exports/descriptions.md) | `solid-craft/descriptions` | 详情页键值展示用原生 dl / dt / dd 语义；data-scui-column 派生网格列数、data-scui-span 控制跨列，窄屏强制单列，表头按内容缺席。 |
| [Upload 上传](exports/upload.md) | `solid-craft/upload` | 点击 / 拖拽共用原生文件入口，customRequest 单点注入传输并回调进度 / 成功 / 失败；文件列表支持删除、取消、重试与错误态，Form.Item 直接把 fileList 当字段值。 |
| [Tree 树](exports/tree.md) | `solid-craft/tree` | 展开、勾选、选中、异步加载、虚拟滚动与原生拖拽五能力；ARIA 树语义与键盘导航齐备，交互状态收在单一引擎。 |
| [Cascader 级联选择](exports/cascader.md) | `solid-craft/cascader` | 逐列展开与路径回显，支持按标题搜索直达和异步加载；展开与取层复用 Tree 引擎，浮层复用锚定原语。 |
| [TreeSelect 树选择](exports/tree-select.md) | `solid-craft/tree-select` | Tree 与 Select 组合：树面板直接复用 Tree 组件，支持单选回显、多选级联与搜索过滤；浮层由锚定原语承担。 |
| [Slider 选择范围](exports/slider.md) | `solid-craft/slider` | 单值与范围选择，支持刻度、键盘步进与数值输入；端点各自有可访问数值语义，横条指针与输入框共用同一写入出口。 |
| [Rate 星级](exports/rate.md) | `solid-craft/rate` | 星级选择，支持半星、只读与清除；单个数值语义承载键盘与点击，星形用图形路径不占字符。 |
| [Menu 导航菜单](exports/menu.md) | `solid-craft/menu` | 垂直 / 水平 / 内嵌三档与折叠态；子菜单就地铺平，方向键、Home / End 与 Enter / Space 键盘可达，不依赖路由。 |
| [Breadcrumb 面包屑](exports/breadcrumb.md) | `solid-craft/breadcrumb` | 层级路径与装饰性分隔符；末项标记当前页，中间项的下拉复用锚定浮层原语，组件层零重复实现。 |
| [Steps 流程条](exports/steps.md) | `solid-craft/steps` | 线型 / 内联两档与水平 / 垂直方向；前序完成、当前态、后续等待由当前步单点推导，点击可回写索引。 |
| [Dropdown 下拉菜单](exports/dropdown.md) | `solid-craft/dropdown` | 菜单项、分割线与禁用态；浮层、定位与焦点全部由锚定原语承担。 |
| [Popover 气泡](exports/popover.md) | `solid-craft/popover` | 标题、说明与正文分层的富内容气泡，浮层与关闭出口由锚定原语负责。 |
| [Notification 通知](exports/notification.md) | `solid-craft/notification` | 单条通知支持语义、持续时间与操作区；队列与位置由全局反馈通道管理。 |
| [Progress 进度](exports/progress.md) | `solid-craft/progress` | 线形、圆形与分段三档；语义状态单点输出，分段填充交给样式层计算。 |
| [Result 结果](exports/result.md) | `solid-craft/result` | 成功、失败与异常结果的预设文案和图形由组件提供，业务侧可单点覆盖。 |
| [Badge 徽标](exports/badge.md) | `solid-craft/badge` | 计数与圆点两档走 data-scui-variant，配色沿用 data-scui-color；超过上限显示「上限+」，计数为 0 时默认整块缺席，圆点恒带无障碍文案。 |
| [Avatar 头像](exports/avatar.md) | `solid-craft/avatar` | 图片 / 文字 / 图标三态共用一层根节点，加载失败时失败的 img 直接离开 DOM 并逐级回退；尺寸走 data-scui-size，形状走 data-scui-variant。 |
| [Timeline 时间轴](exports/timeline.md) | `solid-craft/timeline` | 原生 ul / li 语义，单列与左右交替两档；节点配色复用 data-scui-color，末项用 data-scui-last 收掉连接线，pending 追加一个空心节点。 |
| [Statistic 数值统计](exports/statistic.md) | `solid-craft/statistic` | 标题 / 前缀 / 数字 / 后缀四块按内容缺席；千分位与精度走 big.js 十进制通道，0.145 保留两位得到 0.15，不受二进制浮点影响。 |
| [List 列表](exports/list.md) | `solid-craft/list` | 数据驱动的基础列表：条目渲染走 Index，数据换引用不重建整行；空态复用 Empty、加载态复用 Spin，两者互斥。 |
| [Collapse 折叠面板](exports/collapse.md) | `solid-craft/collapse` | 键盘与 ARIA 由 Kobalte Accordion 承担，多开与手风琴两档；展开态落 data-scui-expanded 恒输出两态，禁用项标题按钮原生 disabled。 |
| [Segmented 分段控制器](exports/segmented.md) | `solid-craft/segmented` | 单选语义：根是 radiogroup、每项一个原生 radio，键盘由原语提供；选中态落 data-scui-current，与 :checked 双通道。 |
| [Carousel 轮播](exports/carousel.md) | `solid-craft/carousel` | 位移是纯 CSS 变量，组件层不按像素算位置；箭头与圆点都是真按钮，非当前页 aria-hidden + visibility 隐藏，避免 Tab 走进被藏起来的页。 |
| [Splitter 分栏](exports/splitter.md) | `solid-craft/splitter` | 两栏分栏，分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。 |
| [Flex 弹性布局](exports/flex.md) | `solid-craft/flex` | 容器的主轴分布与交叉轴对齐各用独立属性表达：justify 管主轴、align 管交叉轴，间距复用 size 档位；wrap 与 inline 存在即真。 |
| [Image 图片](exports/image.md) | `solid-craft/image` | object-fit 走内联样式（它是参数不是状态），加载失败换成 fallback；点击预览复用共享浮层原语，不开预览时不制造可聚焦的按钮。 |
| [AutoComplete 联想输入](exports/auto-complete.md) | `solid-craft/auto-complete` | 输入框文本就是值：键入即筛本地候选项，允许自由文本不被清空，onSearch 防抖后可用于远程检索；键盘与 ARIA 走原语。 |
| [Transfer 穿梭框](exports/transfer.md) | `solid-craft/transfer` | 两栏由「全量数据 + 已选集合」派生：勾选只是临时状态，按按钮才写值，输出顺序跟随数据源；支持面板搜索、全选半选与禁用项。 |
| [ConfigProvider 全局配置](exports/config-provider.md) | `solid-craft/config-provider` | locale / 主题 / 密度 / 书写方向 / z-index 基准 / Portal 容器的单一注入点；themeTarget 可把主题写到包裹元素或根节点，system 主题只在客户端跟随系统偏好。 |

## 指南与设计

- [设计 Token](design/tokens.md)
- [色彩](design/color.md)
- [布局与间距](design/layout.md)
- [动效](design/motion.md)
- [暗色主题](design/dark.md)
- [密度与方向](design/density.md)
- [快速开始](guides/getting-started.md)
- [SSR 与 Hydration](guides/ssr.md)
- [Vite 消费](guides/vite.md)
- [Webpack 5 消费](guides/webpack.md)
- [Rspack 消费](guides/rspack.md)

## 规范摘录

> 规范摘录：`docs/01-技术选型.md` → ## 1. 背景与约束


| 维度 | 假设 |
| --- | --- |
| 使用场景 | 企业内部中后台：表单、列表、详情、审批、权限、报表入口 |
| 团队 | 3–4 名前端 + 1 名设计/视觉评审（可兼职）+ 0.5 QA/自动化（可调整） |
| 技术栈 | 新项目以 SolidJS 为主；可能并存 Vite / Webpack 5 / Rspack / SolidStart |
| 运行环境 | 桌面端为主，Chrome / Edge 为主；Firefox / Safari best effort；可能运行在微前端容器中 |
| 交付 | 私有 npm registry，内部文档站，长期维护 |
| 非目标 | 不做低代码设计器、不做图表库、不做富文本编辑器内核、不追求覆盖 AntD 全量组件 |

选型优先级：**稳定可维护 > 企业场景匹配 > 无障碍与可测试性 > 开发体验 > 包体积**。

> Ant Design / Semi Design 是 React-only，TDesign 目前没有官方 Solid 版本。用 Web Components 包装会引入 SSR、主题、事件、类型和表单集成问题，因此选择自研 Solid 组件层，而不是二次包装现有库。

---
