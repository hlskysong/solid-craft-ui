# 根入口 `solid-craft`

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

`solid-craft` 是 `solid-craft` 的公开子路径，条件导出如下。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft';
```

## API

该子路径不暴露组件 Props。

## 根入口导出清单

- `solid-craft/button` → Button 按钮：触发操作的主控件，支持变体、语义色、尺寸、形状、加载与图标。
- `solid-craft/icon` → Icon 图标：语义色与尺寸统一的图标容器，装饰性图标自动对读屏隐藏。
- `solid-craft/typography` → Typography 排版：Title / Text / Paragraph / Link 的层级、修饰与语义色。
- `solid-craft/space` → Space 间距：水平 / 垂直排列、间距档位、分隔与换行。
- `solid-craft/divider` → Divider 分割线：水平 / 垂直分割，支持虚线与带文字。
- `solid-craft/layout` → Layout 布局：Header / Sider / Content / Footer 页面骨架与可折叠侧边栏。
- `solid-craft/grid` → Grid 栅格：24 栅格 Row / Col、间距、偏移与响应式断点。
- `solid-craft/input` → Input 输入框：单行 / 多行 / 数字输入，前后缀、清除、密码显隐、回车搜索、自动高度、字数统计与步进精度。
- `solid-craft/checkbox` → Checkbox 多选框：单选 / 半选 / 多选框组，支持选项数组、整组禁用、排列方向与全选联动。
- `solid-craft/radio` → Radio 单选框：单选框组与独立单选，支持选项数组、整组尺寸、排列方向与字段值驱动。
- `solid-craft/switch` → Switch 开关：带开关语义的二态控件，支持三档尺寸、受控值与原生键盘切换。
- `solid-craft/app` → App 全局反馈：Message / Notification 的上下文宿主与静态 API，脱离组件树亦可调用，错误提示可被 Form 复用。
- `solid-craft/select` → Select 选择器：单选下拉，支持本地搜索、清除、空态与加载态；键盘与弹层定位由原语承担，SSR 只输出触发器静态骨架。
- `solid-craft/form` → Form 表单：表单引擎与字段壳：受控值、六类校验规则、三种布局、错误滚动与 label 三件套，SSR 输出完整静态骨架。
- `solid-craft/date-picker` → DatePicker 日期选择：单选日期：min / max / disabledDate、自定义格式、中文 locale 与键盘导航；支持时区偏移显示与按时区取今天，日期运算走 @internationalized/date，SSR 不取当前时间。
- `solid-craft/range-picker` → DatePicker.RangePicker 日期范围：规范名 DatePicker.RangePicker（docs/04 §10 的子组件记法），实现走独立子路径 solid-craft/range-picker；双输入框日期区间支持悬停预览、反向归一化、键盘落点、showTime 与时区偏移。
- `solid-craft/time-picker` → TimePicker 时间选择：独立时间选择：时 / 分 / 秒列、12 / 24 小时制、min·max 与 disabledTime 禁用；值为 24 小时制 HH:mm，也可由 DatePicker showTime 复用同一面板。
- `solid-craft/table` → Table 表格：数据表格：列配置、排序筛选、行选择、客户端 / 服务端分页与空 / 加载态；直接组合 Pagination / Empty / Spin，onChange 一次给出三参完整快照，SSR 输出完整静态骨架。
- `solid-craft/pagination` → Pagination 分页：页码、每页条数、快速跳转三段式；总页数变化时当前页自动收敛不越界，受控与非受控同口径，窄屏换行不横向溢出。
- `solid-craft/empty` → Empty 空状态：插画 + 描述 + 可选操作区；内置插画随主题取 currentColor，image 传 null 可退化为纯文字空状态。
- `solid-craft/skeleton` → Skeleton 骨架屏：text / card / table / button / avatar 五种形状；行块高直接引用正文行高与按钮、表格的尺寸 token，骨架与真实内容同高，切换不抖动。
- `solid-craft/spin` → Spin 加载中：独立转圈与包裹遮罩两种形态；delay 延迟显示避免短请求闪烁，遮罩用 color-mix 适配深浅主题，转圈恒带可读文案。
- `solid-craft/modal` → Modal 对话框：受控打开与外部按钮驱动；异步确认期间防重复提交并拦截 ESC / 遮罩关闭；焦点陷阱与关闭后焦点归还触发元素，SSR 只输出静态骨架。
- `solid-craft/drawer` → Drawer 抽屉：与 Modal 共用同一份浮层原语；left / right / top / bottom 四方向贴边，三档尺寸与显式宽高按方向归一，焦点陷阱与键盘行为不重复实现，SSR 只输出静态骨架。
- `solid-craft/alert` → Alert 警告提示：页内常驻反馈条：四种语义类型、标题与描述、可关闭、右侧操作区；操作区可直接调用 T2-06 的全局 message 通道，SSR 只输出静态骨架。
- `solid-craft/tooltip` → Tooltip 文字提示：锚定浮层：十二向定位与翻转、打开/关闭延迟、可选箭头；ESC 与焦点归还沿用锚定原语，不重复实现第二套契约，SSR 只输出触发按钮。
- `solid-craft/popconfirm` → Popconfirm 气泡确认：锚定确认气泡：onOk 返回 Promise 期间进入 pending 并拦截全部关闭入口，resolve 后关闭、reject 可重试；与 Modal 共用同一套异步协议。
- `solid-craft/card` → Card 卡片：标题 / 操作区 / 封面 / 正文四块结构，按内容缺席不留空盒子；加载态复用 data-scui-loading 并直接组合 Skeleton，切换前后不抖动，SSR 全量输出静态骨架。
- `solid-craft/tag` → Tag 标签：五档配色沿用 Button 的 data-scui-color，四形态对齐 TDesign 的 data-scui-variant（dark / light / outline / light-outline）；边框复用存在即真的 data-scui-bordered；可关闭按钮恒带无障碍文案，非受控关闭与 Alert 同口径。
- `solid-craft/tabs` → Tabs 标签页：线型 / 卡片两档走 data-scui-variant；键盘导航、焦点与 tablist 语义全部由 Kobalte 原语承担，组件层零重复实现；content 惰性工厂让懒加载真的推迟节点创建。
- `solid-craft/descriptions` → Descriptions 详情列表：详情页键值展示用原生 dl / dt / dd 语义；data-scui-column 派生网格列数、data-scui-span 控制跨列，窄屏强制单列，表头按内容缺席。
- `solid-craft/upload` → Upload 上传：点击 / 拖拽共用原生文件入口，customRequest 单点注入传输并回调进度 / 成功 / 失败；文件列表支持删除、取消、重试与错误态，Form.Item 直接把 fileList 当字段值。
- `solid-craft/tree` → Tree 树：展开、勾选、选中、异步加载、虚拟滚动与原生拖拽五能力；ARIA 树语义与键盘导航齐备，交互状态收在单一引擎。
- `solid-craft/cascader` → Cascader 级联选择：逐列展开与路径回显，支持按标题搜索直达和异步加载；展开与取层复用 Tree 引擎，浮层复用锚定原语。
- `solid-craft/tree-select` → TreeSelect 树选择：Tree 与 Select 组合：树面板直接复用 Tree 组件，支持单选回显、多选级联与搜索过滤；浮层由锚定原语承担。
- `solid-craft/slider` → Slider 选择范围：单值与范围选择，支持刻度、键盘步进与数值输入；端点各自有可访问数值语义，横条指针与输入框共用同一写入出口。
- `solid-craft/rate` → Rate 星级：星级选择，支持半星、只读与清除；单个数值语义承载键盘与点击，星形用图形路径不占字符。
- `solid-craft/menu` → Menu 导航菜单：垂直 / 水平 / 内嵌三档与折叠态；子菜单就地铺平，方向键、Home / End 与 Enter / Space 键盘可达，不依赖路由。
- `solid-craft/breadcrumb` → Breadcrumb 面包屑：层级路径与装饰性分隔符；末项标记当前页，中间项的下拉复用锚定浮层原语，组件层零重复实现。
- `solid-craft/steps` → Steps 流程条：线型 / 内联两档与水平 / 垂直方向；前序完成、当前态、后续等待由当前步单点推导，点击可回写索引。
- `solid-craft/dropdown` → Dropdown 下拉菜单：菜单项、分割线与禁用态；浮层、定位与焦点全部由锚定原语承担。
- `solid-craft/popover` → Popover 气泡：标题、说明与正文分层的富内容气泡，浮层与关闭出口由锚定原语负责。
- `solid-craft/notification` → Notification 通知：单条通知支持语义、持续时间与操作区；队列与位置由全局反馈通道管理。
- `solid-craft/progress` → Progress 进度：线形、圆形与分段三档；语义状态单点输出，分段填充交给样式层计算。
- `solid-craft/result` → Result 结果：成功、失败与异常结果的预设文案和图形由组件提供，业务侧可单点覆盖。
- `solid-craft/badge` → Badge 徽标：计数与圆点两档走 data-scui-variant，配色沿用 data-scui-color；超过上限显示「上限+」，计数为 0 时默认整块缺席，圆点恒带无障碍文案。
- `solid-craft/avatar` → Avatar 头像：图片 / 文字 / 图标三态共用一层根节点，加载失败时失败的 img 直接离开 DOM 并逐级回退；尺寸走 data-scui-size，形状走 data-scui-variant。
- `solid-craft/timeline` → Timeline 时间轴：原生 ul / li 语义，单列与左右交替两档；节点配色复用 data-scui-color，末项用 data-scui-last 收掉连接线，pending 追加一个空心节点。
- `solid-craft/statistic` → Statistic 数值统计：标题 / 前缀 / 数字 / 后缀四块按内容缺席；千分位与精度走 big.js 十进制通道，0.145 保留两位得到 0.15，不受二进制浮点影响。
- `solid-craft/list` → List 列表：数据驱动的基础列表：条目渲染走 Index，数据换引用不重建整行；空态复用 Empty、加载态复用 Spin，两者互斥。
- `solid-craft/collapse` → Collapse 折叠面板：键盘与 ARIA 由 Kobalte Accordion 承担，多开与手风琴两档；展开态落 data-scui-expanded 恒输出两态，禁用项标题按钮原生 disabled。
- `solid-craft/segmented` → Segmented 分段控制器：单选语义：根是 radiogroup、每项一个原生 radio，键盘由原语提供；选中态落 data-scui-current，与 :checked 双通道。
- `solid-craft/carousel` → Carousel 轮播：位移是纯 CSS 变量，组件层不按像素算位置；箭头与圆点都是真按钮，非当前页 aria-hidden + visibility 隐藏，避免 Tab 走进被藏起来的页。
- `solid-craft/splitter` → Splitter 分栏：两栏分栏，分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。
- `solid-craft/flex` → Flex 弹性布局：容器的主轴分布与交叉轴对齐各用独立属性表达：justify 管主轴、align 管交叉轴，间距复用 size 档位；wrap 与 inline 存在即真。
- `solid-craft/image` → Image 图片：object-fit 走内联样式（它是参数不是状态），加载失败换成 fallback；点击预览复用共享浮层原语，不开预览时不制造可聚焦的按钮。
- `solid-craft/auto-complete` → AutoComplete 联想输入：输入框文本就是值：键入即筛本地候选项，允许自由文本不被清空，onSearch 防抖后可用于远程检索；键盘与 ARIA 走原语。
- `solid-craft/transfer` → Transfer 穿梭框：两栏由「全量数据 + 已选集合」派生：勾选只是临时状态，按按钮才写值，输出顺序跟随数据源；支持面板搜索、全选半选与禁用项。
- `solid-craft/config-provider` → ConfigProvider 全局配置：locale / 主题 / 密度 / 书写方向 / z-index 基准 / Portal 容器的单一注入点；themeTarget 可把主题写到包裹元素或根节点，system 主题只在客户端跟随系统偏好。

- `solid-craft/config-provider` → ConfigProvider 全局配置

## 相关规范

> 规范摘录：`docs/02-架构设计.md` → ### 3.2 消费方式


```tsx
// 推荐：按组件引入（tree-shaking 最稳）
import { Button } from 'solid-craft/button';
import 'solid-craft/styles.css';

// 或：根导出
import { Button, Input, Form } from 'solid-craft';
```

CSS 采用**显式引入**，原因：

- 避免 JS 隐式副作用，SSR / Webpack / Rspack / 微前端行为可预测。
- 允许两种粒度：
  - 全量：`import 'solid-craft/styles.css'`（tokens + base + 所有组件）
  - 按需：`import 'solid-craft/styles/base.css'` + `import 'solid-craft/styles/components/button.css'`
- 后续可提供 `unplugin-solid-craft` 自动按需引入 CSS，但不作为 v1 前置条件。

> 注意：CSS 显式引入意味着业务方必须记得加。文档、脚手架模板、lint 提示中都要强调；`examples/*` 作为正确用法基准。
