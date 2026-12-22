# T6-02 P0 组件 A11y 真人听读清单

> 用途：NVDA（Windows + Firefox / Chrome）与 VoiceOver（macOS + Safari）逐条验收。  
> 机器侧已完成：axe 扫全部 212 个 Demo（0 serious / critical）、33 个 P0 键盘路径逐条实测（`tests/e2e/specs/p0-keyboard.spec.ts`）。  
> 本清单只覆盖**机器不能替人签字**的部分：读屏实际播报、语义是否自然、焦点归还是否可感知。  
> 验收口径：每条填 ✅ / ❌，任一 ❌ 需写具体现象；全部 ✅ 后由 Aming 在 docs/08 §30.90 签字，T6-02 才可勾 `[x]`。

## 通用操作

1. 打开 `pnpm docs:dev`，浏览器进 `http://127.0.0.1:4173/components/<slug>/<demo>`（不要带 `standalone=1`，听读要走真实文档站）。
2. NVDA：插入键 + F7 读元素列表；`Tab` / `Shift+Tab` 走焦点；`Space` 切开关；`Enter` 激活。
3. VoiceOver：`Cmd+F5` 开启；`Tab` 走焦点；`VO+Space` 激活；`VO+Shift+Down` 进弹层。
4. 每条都做两遍：**鼠标不用**（纯键盘）与 **屏幕不看**（只看 / 只听读屏输出）。

## 逐条清单（docs/04 §3.1 P0 共 33 项）

| #  | P0 组件          | Demo 路由                             | 机器已测                        | 真人听读要点                                      | 结果 |
| -- | -------------- | ----------------------------------- | --------------------------- | ------------------------------------------- | -- |
| 1  | ConfigProvider | `/components/config-provider/basic` | Tab 到达子树按钮                  | 读到「子树按钮」，容器本身不插入无意义朗读；注入的 locale 文案语言标记正确   | ☐  |
| 2  | App            | `/components/app/context`           | Enter 触发局部消息                | 应播报成功提示，角色为 `status`，不打断当前焦点                | ☐  |
| 3  | Button         | `/components/button/basic`          | Tab + Enter / Space         | 读名称、按钮角色；loading 时读「忙」；禁用态不可聚焦              | ✓  |
| 4  | Icon           | `/components/icon/basic`            | 零可聚焦节点                      | 图标被跳过，不读 SVG 路径或乱码                          | ☐  |
| 5  | Typography     | `/components/typography/basic`      | Tab + Enter 锚点              | Link 读「链接」与文字；Title / Paragraph 层级朗读自然      | ☐  |
| 6  | Space          | `/components/space/basic`           | 内部按钮 Tab 可达                 | 容器不读，焦点按顺序穿过内部按钮，不跳跃                        | ☐  |
| 7  | Divider        | `/components/divider/basic`         | 零可聚焦节点                      | 有文字分隔时读一次文字，无文字时完全跳过                        | ☐  |
| 8  | Layout         | `/components/layout/basic`          | Enter 折叠，`aria-expanded` 同步 | 读「切换侧边栏，按钮，已展开 / 已折叠」，状态变化能听到               | ☐  |
| 9  | Grid           | `/components/grid/basic`            | 零可聚焦节点                      | 栅格单元不被逐个朗读，只读真实内容                           | ☐  |
| 10 | Input          | `/components/input/basic`           | 键入 + Enter 搜索               | 读标签、值、占位；清除 / 密码显隐按钮各有独立名称                  | ☐  |
| 11 | InputNumber    | `/components/input/number-step`     | ↑ ×3 得 0.3                  | 读「小数步进，编辑框，0」；步进后读到新值，无浮点尾数                 | ☐  |
| 12 | Checkbox       | `/components/checkbox/basic`        | Space 切 `aria-checked`      | 读「默认未选中，复选框，未选中 / 已选中」；半选读「部分选中」            | ☐  |
| 13 | Radio          | `/components/radio/basic`           | Space 选中                    | 读单选组名与项名；同组方向键切换自然，不读成多个独立单选                | ☐  |
| 14 | Switch         | `/components/switch/basic`          | Space 切 `aria-checked`      | 必须读「开关」而非「复选框」，状态读「开 / 关」                   | ☐  |
| 15 | Select         | `/components/select/basic`          | Enter 展开 / Esc 收起           | 读当前值、组合框角色；展开后读选项数与当前项；Esc 后焦点回触发器          | ☐  |
| 16 | Form           | `/components/form/basic`            | Enter 提交                    | 每个 Form.Item 标签与控件关联；校验错误读得出来且不丢焦点          | ☐  |
| 17 | DatePicker     | `/components/date-picker/basic`     | ↓ 展开 / Esc 关闭               | 读「入职日期，组合框」；方向键进入日历后读年月与日；Enter 是确认草稿不是展开   | ☐  |
| 18 | Upload         | `/components/upload/basic`          | Enter 删除文件                  | 上传区读名称与接受类型；删除按钮读「删除 设备清单.pdf」，删除后焦点不落空     | ☐  |
| 19 | Table          | `/components/table/crud-list`       | Enter 打开新增 Modal            | 表头列名与排序状态可读；操作按钮读「新增计划」；行操作不靠颜色区分           | ☐  |
| 20 | Pagination     | `/components/pagination/basic`      | Enter 翻页，`aria-current` 同步  | 读「分页，导航」与「第 2 页，当前页」；上一页 / 下一页边界禁用可感知       | ☐  |
| 21 | Card           | `/components/card/basic`            | Tab 到达操作按钮                  | 标题作为标题读，操作区按钮单独可达；无标题时不多读空盒子                | ☐  |
| 22 | Tag            | `/components/tag/closable`          | Enter 关闭并计数                 | 关闭按钮读「移除已通过标签」；关闭后焦点移到相邻可聚焦节点，不回 body       | ☐  |
| 23 | Tabs           | `/components/tabs/basic`            | → 切页                        | 读标签列表、选中态与关联面板；Home / End 首末跳可读             | ☐  |
| 24 | Empty          | `/components/empty/with-action`     | Tab 到达新建按钮                  | 空态文案可读，插画跳过；操作按钮名称清楚                        | ☐  |
| 25 | Skeleton       | `/components/skeleton/basic`        | 零可聚焦节点                      | 骨架不读「正文内容」造成误解；加载完成切换播报可感知                  | ☐  |
| 26 | Descriptions   | `/components/descriptions/basic`    | Tab 到达编辑按钮                  | `dl/dt/dd` 读成「项目编号，WJ-2026-012」键值配对，不读成连续文字 | ☐  |
| 27 | Alert          | `/components/alert/closable`        | Enter 关闭并计数                 | 类型（成功 / 警告）可读；关闭按钮读「关闭」；操作区按钮独立于描述          | ☐  |
| 28 | Message        | `/components/app/basic`             | Enter 产出 `role=status`      | 提示自动播报且不抢焦点；多条按时间顺序读，不叠加重复                  | ☐  |
| 29 | Modal          | `/components/modal/focus`           | Enter 打开 / Esc 关闭           | 读对话框标题，`aria-modal` 让背景内容不可达；Esc 后焦点回触发按钮   | ☐  |
| 30 | Drawer         | `/components/drawer/focus`          | Enter 打开 / Esc 关闭           | 同 Modal，额外确认四方向打开时标题与关闭按钮都在焦点路径内            | ☐  |
| 31 | Tooltip        | `/components/tooltip/basic`         | 聚焦即显示                       | 聚焦触发器时提示被播报，不要求鼠标 hover；移开焦点后不残留朗读          | ☐  |
| 32 | Popconfirm     | `/components/popconfirm/basic`      | Enter 展开 / Esc 收起           | 读确认标题与描述；取消 / 确定按钮各有名称；Esc 后焦点回触发元素         | ☐  |
| 33 | Spin           | `/components/spin/basic`            | 零可聚焦节点                      | 转圈读固定文案（如「正在加载设备清单」），不读成空元素                 | ☐  |

## 签字

- NVDA 环境 / 版本：\____________　验证人：\____________　日期：\____________
- VoiceOver 环境 / 版本：\____________　验证人：\____________　日期：\____________
- 结论：☐ 全部通过（可勾 T6-02）　☐ 有问题（列出条目号与现象，T6-02 保持 `[ ]`）
