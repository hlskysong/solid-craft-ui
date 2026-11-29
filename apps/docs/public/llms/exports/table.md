# Table 表格（`solid-craft/table`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

数据表格：列配置、排序筛选、行选择、客户端 / 服务端分页与空 / 加载态；直接组合 Pagination / Empty / Spin，onChange 一次给出三参完整快照，SSR 输出完整静态骨架。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/table/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/table/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/table/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/table/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/table';
```

## API

### TableSortState

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `columnKey` | `string` | — | 排序列标识。 | 是 |
| `direction` | `TableSortDirection` | — | 当前方向。 | 是 |

### TablePaginationState

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `current` | `number` | — | — | 是 |
| `pageSize` | `number` | — | — | 是 |
| `total` | `number` | — | — | 是 |

### TablePaginationConfig

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `total` | `number` | — | 服务端总条数；`server` 模式必给，客户端模式忽略。 | 否 |
| `current` | `number` | — | 受控当前页；给了点击只发 `onChange`，组件内不保存页码。 | 否 |
| `defaultCurrent` | `number` | — | 非受控初始页码；只在 setup 期读一次。 @default 1 | 否 |
| `pageSize` | `number` | — | 受控每页条数。 | 否 |
| `defaultPageSize` | `number` | — | 非受控初始每页条数。 @default 10 | 否 |
| `pageSizeOptions` | `readonly number[]` | — | 每页条数候选值；`showSizeChanger` 开启时渲染成原生下拉。 | 否 |
| `showSizeChanger` | `boolean` | — | 是否显示每页条数切换器。 @default false | 否 |
| `showQuickJumper` | `boolean` | — | 是否显示快速跳转。 @default false | 否 |
| `showTotal` | `(total: number, range: readonly [number, number]) => JSX.Element` | — | 总数文案渲染；拿到的是区间，调用方不必自己算 `(current - 1) * pageSize`。 | 否 |

### TableChange

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `filters` | `TableFilters` | — | 当前生效的筛选状态。 | 是 |
| `sorter` | `TableSorter` | — | 当前生效的有序排序状态。 | 是 |
| `pagination` | `TablePaginationState \| undefined` | — | 完整分页快照；未启用分页（未传 `pagination` 或传 `false`）时为 `undefined`。 | 是 |

### TableFilterOption

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `text` | `string` | — | 展示文案。 | 是 |
| `value` | `string` | — | 参与匹配的字符串值（与 `dataIndex` 取值的文本化结果比较）。 | 是 |

### TableFilterDropdownContext

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `columnKey` | `string` | — | 当前列 key。 | 是 |
| `selectedValues` | `readonly string[]` | — | 当前列已选中的值。 | 是 |
| `setSelectedValues` | `(values: readonly string[]) => void` | — | 写入选中值；会触发 `onChange`。 | 是 |
| `confirm` | `() => void` | — | 关闭面板。 | 是 |
| `reset` | `() => void` | — | 清空当前列筛选。 | 是 |

### TableRowSelection

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `type` | `TableSelectionType` | `'checkbox'` | 选择模式。 | 否 |
| `selectedRowKeys` | `readonly string[]` | `undefined` | 受控选中行键；给了就不在组件内部保存选择，点击只发 `onChange`。 | 否 |
| `defaultSelectedRowKeys` | `readonly string[]` | `[]` | 非受控选中初值；只在 setup 期读一次。 | 否 |
| `onChange` | `(keys: readonly string[], rows: readonly T[]) => void` | `undefined` | 选中变化出口。`keys` 是归一后的完整选中集合；`rows` 是按当前 `data` 能解析到的行对象（受控值含视图外 key 时会短于 `keys`）。 | 否 |
| `isRowDisabled` | `(row: T, index: number) => boolean` | `undefined` | 行选择禁用判定：返回 `true` 的行不渲染可交互控件、不进全选集合。 只影响选择列，不改行内容与文字颜色（禁用不靠降对比度表达，避免 axe `color-contrast`）。 | 否 |

### TableExpandable

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `expandedRowKeys` | `readonly string[]` | `undefined` | 受控展开行键；给了就不在组件内部保存展开态，切换只发 `onExpandedRowsChange`。 | 否 |
| `defaultExpandedRowKeys` | `readonly string[]` | `[]` | 非受控展开初值；只在 setup 期读一次。 | 否 |
| `onExpandedRowsChange` | `(keys: readonly string[]) => void` | `undefined` | 展开态变化出口；`keys` 是归一后的完整展开集合。 | 否 |
| `expandedRowRender` | `(row: T, index: number) => JSX.Element` | `undefined` | 自定义展开内容；给了才渲染展开行。树形节点自身的子行不依赖此函数。 | 否 |
| `rowExpandable` | `(row: T) => boolean` | `undefined` | 是否允许展开：返回 `false` 的行不渲染展开触发器。 | 否 |

### TableRowMeta

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `rowKey` | `string` | — | 归一化行键；缺省 `rowKey` 时按可见行序号兜底。 | 是 |
| `level` | `number` | — | 树层级：顶层 0，每下一层 +1。 | 是 |
| `hasChildren` | `boolean` | — | 是否含可展开子行。 | 是 |
| `canExpand` | `boolean` | — | 本行是否渲染展开触发器。 | 是 |

### TableCellAddress

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `rowKey` | `string` | — | 行键（与 `rowKeyOf` / 选择态同一口径）。 | 是 |
| `columnKey` | `string` | — | 列键（`key` 归一化后的字符串）。 | 是 |

### TableCellSave

继承：`TableCellAddress`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | — | 编辑后的新值（内置编辑控件统一给字符串，自定义控件可给任意值）。 | 是 |
| `previousValue` | `unknown` | — | 编辑前的原始值。 | 是 |
| `row` | `T` | — | 所在行对象。 | 是 |
| `index` | `number` | — | 所在行序号（分页 / 树形 / 可见区计算后的视图序号）。 | 是 |

### TableCellEditContext

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `() => unknown` | — | 当前编辑值 getter。 | 是 |
| `setValue` | `(value: unknown) => void` | — | 写编辑值（不提交）。 | 是 |
| `save` | `() => void` | — | 提交保存。 | 是 |
| `cancel` | `() => void` | — | 取消编辑。 | 是 |
| `row` | `T` | — | 当前行对象。 | 是 |
| `index` | `number` | — | 当前行序号。 | 是 |
| `column` | `import('./table-engine').ResolvedTableColumn<T>` | — | 当前列。 | 是 |

### TableEditable

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `editingCell` | `TableCellAddress \| undefined` | `undefined` | 受控编辑单元格地址；给了就不在组件内部保存编辑态，进入 / 退出只回调。 | 否 |
| `defaultEditingCell` | `TableCellAddress` | `undefined` | 非受控编辑初值；只在 setup 期读一次。 | 否 |
| `onEditingCellChange` | `(cell: TableCellAddress \| undefined) => void` | — | 编辑态变化出口（进入与退出都发；退出时值为 `undefined`）。 | 否 |
| `onSave` | `(change: TableCellSave<T>) => boolean \| void \| Promise<boolean \| void>` | — | 保存出口；调用方在这里做 Form 校验与 `data` 回写。 返回 `false`（含 Promise）表示校验未通过，保留编辑态让用户改值；其余一律关闭。 | 否 |
| `onCancel` | `(cell: TableCellAddress) => void` | — | 取消出口，参数是取消前的编辑地址。 | 否 |
| `renderEdit` | `(context: TableCellEditContext<T>) => JSX.Element` | `undefined` | 自定义编辑控件；不传时用内置原生 input + 保存 / 取消按钮。 返回值落在 `<td>` 内，可组合 `<Form.Item>` 做校验。 | 否 |

### TableColumnSetting

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `visibleColumnKeys` | `readonly string[]` | `undefined` | 受控可见列键；未列出的列隐藏。给了就不在内部保存显隐态。 | 否 |
| `defaultVisibleColumnKeys` | `readonly string[]` | `undefined` | 非受控可见初值；未给时全部可见。只在 setup 期读一次。 | 否 |
| `onVisibleColumnKeysChange` | `(keys: readonly string[]) => void` | — | 显隐变化出口，值是归一后的完整可见列键集合。 | 否 |
| `columnOrder` | `readonly string[]` | `undefined` | 受控列顺序；未列出的列按原顺序排在末尾。 | 否 |
| `defaultColumnOrder` | `readonly string[]` | — | 非受控顺序初值；只在 setup 期读一次。 @default undefined | 否 |
| `onColumnOrderChange` | `(order: readonly string[]) => void` | — | 顺序变化出口，值是归一后的完整列键序列。 | 否 |

### TableColumn

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string` | `undefined` | 列标识；未传时取 `dataIndex`，再未传时由引擎按列序号生成。 | 否 |
| `fixed` | `'left' \| 'right'` | `undefined` | 固定列方向：横向滚动时保持可见。左侧列的偏移按列顺序累加、右侧列按反向累加。 固定列请用数字 `width`（px）以保证偏移可累加；百分比宽度按 0 处理。 | 否 |
| `title` | `string` | — | 表头文案；同时是 `<th scope="col">` 的可访问名称。 | 是 |
| `dataIndex` | `TableRowKey<T>` | `undefined` | 取值字段名。不传时 `render` 收到 `undefined`，由调用方自行从 `row` 取值。 | 否 |
| `width` | `number \| string` | `undefined` | 列宽，写进 `<col>` 的 `style`。数字按 px，字符串原样落地（可用 `20%`）。 | 否 |
| `align` | `TableAlign` | `'left'` | 水平对齐，同时落到 `<th>` / `<td>` 的 `data-scui-align`。 | 否 |
| `render` | `TableCellRender<T>` | `undefined` | 自定义单元格渲染；给了就不走 `dataIndex` 的默认文本化。 | 否 |
| `editable` | `boolean` | `false` | 该列单元格可编辑；只在表格级 `editable` 存在时生效。 | 否 |
| `sorter` | `boolean \| TableSorterFn<T>` | `undefined` | 可排序：`true` 用内置确定性比较器，函数则用自定义比较器。 表头点击循环「无 → 升序 → 降序 → 无」。 | 否 |
| `filters` | `readonly TableFilterOption[]` | `undefined` | 内置筛选下拉的选项；与 `filterDropdown` 二选一（同时给时自定义优先）。 | 否 |
| `filterMode` | `TableFilterMode` | `'multiple'` | 筛选模式：单选（radio）或复选（checkbox）。 | 否 |
| `filterDropdown` | `TableFilterDropdown<T>` | `undefined` | 自定义筛选面板；通过 context 读写引擎的筛选状态。 | 否 |

### TableProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'style' \| 'onChange' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `columns` | `readonly TableColumn<T>[]` | — | 列配置；顺序即渲染顺序。 | 是 |
| `data` | `readonly T[]` | `[]` | 全量数据。 | 否 |
| `rowKey` | `TableRowKey<T>` | `undefined` | 行键字段名；不传时按行序号兜底。 | 否 |
| `loading` | `boolean` | `false` | 加载态；落到 `data-scui-loading` 与 `aria-busy="true"`。 | 否 |
| `bordered` | `boolean` | `false` | 显示外边框与列分隔线。 | 否 |
| `size` | `TableSize` | `'medium'` | 尺寸（行高档）。 | 否 |
| `density` | `TableDensity` | `'default'` | 密度（单元格内距档）。 | 否 |
| `sorter` | `TableSorter` | `undefined` | 受控排序状态；给了就不在组件内部保存排序，点击只发 `onChange`。 | 否 |
| `defaultSorter` | `TableSorter` | `[]` | 非受控排序初值；只在 setup 期读一次。 | 否 |
| `filters` | `TableFilters` | `undefined` | 受控筛选状态；给了就不在组件内部保存筛选，变更只发 `onChange`。 | 否 |
| `defaultFilters` | `TableFilters` | `{}` | 非受控筛选初值；只在 setup 期读一次。 | 否 |
| `rowSelection` | `TableRowSelection<T>` | `undefined` | 行选择配置；不传则不渲染选择列。 | 否 |
| `expandable` | `TableExpandable<T>` | `undefined` | 展开行 / 树形数据配置；不传时不渲染展开列与展开触发器。 树形数据按行对象的 `childrenColumnName` 字段逐层展开，子行缩进由 `level` 驱动。 | 否 |
| `childrenColumnName` | `string` | `'children'` | 树形子节点字段名；仅 `expandable` 存在时生效。 | 否 |
| `treeIndentSize` | `number` | `16` | 树形每层缩进像素；仅树形行生效，写进单元格 `padding-inline-start`。 | 否 |
| `pagination` | `TablePaginationConfig \| false` | `false` | 分页配置；不传或传 `false` 时完全不渲染分页（保持 T3-01~T3-03 的既有 DOM）。 默认关闭是刻意的：Table 的根节点在 T3-06 多了一层 wrapper，但只在启用分页 / 空态 / 加载态时才出现 footer 与占位节点，既有 Demo 与视觉基线因此零改动。 | 否 |
| `onChange` | `(change: TableChange) => void` | `undefined` | 统一变更出口；排序 / 筛选 / 分页任一变化都带出完整三参快照。 服务端模式下业务侧可直接拿 `pagination` 拼请求参数，不必自己维护页码。 | 否 |
| `server` | `boolean` | `false` | 服务端模式：只把参数交给 `onChange`，**不本地改数据**（行数与原序都不变）。 | 否 |
| `multipleSorters` | `boolean` | `false` | 允许多列同时排序；默认单列（点新列替换旧列）。 | 否 |
| `virtual` | `VirtualScrollConfig` | `undefined` | 固定行高虚拟滚动配置。给了才启用；未给时保持既有全量渲染与 DOM。 服务端仍输出全量行，客户端 `onMount` 后切换为可见区（R4 合规口径）。 与分页同时启用时，可见区只在当前页数据上计算。 | 否 |
| `editable` | `TableEditable<T>` | `undefined` | 可编辑单元格配置；配合列的 `editable: true` 生效。不传时不渲染任何编辑控件。 | 否 |
| `columnSetting` | `TableColumnSetting` | `undefined` | 列设置配置；给了才渲染列设置入口。保存由调用方在回调里完成（SSR-safe）。 | 否 |
| `style` | `string` | `undefined` | 内联样式（字符串形态），落在滚动容器上。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/table/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Table` 的公共类型（T3-01 基座 + T3-02 排序 / 筛选 + T3-03 行选择 + T3-06 分页）。
 *
 * 范围按 `docs/04 §5.1` 的 P0 基本能力与 `docs/08 §4.2` 的 T3-01~T3-06 验收列：
 * 列配置、data / rowKey / loading、尺寸、边框、三档密度、单列 / 多列排序、
 * 受控 / 非受控、内置筛选下拉与自定义 `filterDropdown`、checkbox / radio
 * 行选择、全选 / 半选、禁用行、受控 `selectedRowKeys`，以及客户端 / 服务端
 * 两套分页协议与空 / 加载态占位。
 *
 * 响应式契约按 `docs/04 §6.4`：props 一律传值（调用方自己调用 accessor），
 * 不直接传 signal 函数；组件内部用 `useTableEngine` 把 props 收敛成单一状态
 * memo，视图只读引擎。因此这里**不使用** `MaybeAccessor<T>` —— 列配置里的
 * `render` / `sorter` / `filterDropdown` 都是函数类型，套 `MaybeAccessor`
 * 会踩 R3 的函数型禁用约束。
 *
 * 对外值只用字符串（R2 = A）：`rowKey` / `dataIndex` / 选项 `value` / 排序方向 /
 * 所有档位都是字符串键名或字符串字面量，不暴露 option 对象、不暴露函数型取值器。
 */
import type { JSX } from 'solid-js';

import type { VirtualScrollConfig } from '../../primitives/virtual/types';

/** 表格尺寸档：影响行高，不改变字号档（表头与正文恒同档）。 */
export type TableSize = 'small' | 'medium' | 'large';

/**
 * 密度档，对应 `docs/04 §5.1` 的 `cellPaddingBlock` / `cellPaddingInline`：
 * `default` = 12 / 12（高密度基线）、`comfortable` = 16 / 16、`compact` = 8 / 8。
 */
export type TableDensity = 'comfortable' | 'default' | 'compact';

/** 列水平对齐。 */
export type TableAlign = 'left' | 'center' | 'right';

/** 排序方向；与 `data-scui-sort` 的取值同源。 */
export type TableSortDirection = 'asc' | 'desc';

/** 筛选模式：单选或复选。 */
export type TableFilterMode = 'single' | 'multiple';

/** 行键字段名；只接受字符串键名。 */
export type TableRowKey<T extends object> = Extract<keyof T, string>;

/** 单元格自定义渲染；`value` 是 `dataIndex` 取到的原始值。 */
export type TableCellRender<T extends object> = (
  value: unknown,
  row: T,
  index: number,
) => JSX.Element;

/** 自定义排序比较器；不给时按 `dataIndex` 的原始值做确定性码点 / 数值比较。 */
export type TableSorterFn<T extends object> = (a: T, b: T) => number;

/** 单列排序状态。`columnKey` 是 `TableColumn.key` 归一化后的字符串。 */
export interface TableSortState {
  /** 排序列标识。 */
  columnKey: string;
  /** 当前方向。 */
  direction: TableSortDirection;
}

/**
 * 有序排序状态集合：单列时 1 项、多列时多项、无排序时空数组。
 * 刻意不用 AntD 的「单列对象 / 多列数组」联合 —— Solid 下 props 一律传值，
 * 联合类型会让每个调用方在 `onChange` 里做一次无意义的类型收窄，且 SSR
 * 首帧需要确定的形状。`docs/04 §6.4` 只规定 `onChange` 单一出口，未规定形状。
 */
export type TableSorter = readonly TableSortState[];

/** 筛选状态：列 key → 选中的字符串值。空数组等价于未筛选。 */
export type TableFilters = Record<string, readonly string[]>;

/**
 * 分页协议位（`docs/04 §6.4` 的 `pagination={{ current, pageSize, total }}`）。
 * 与 `PaginationChange` **同形**：T3-06 把 `Pagination` 的一次变更原样放进
 * `TableChange.pagination`，业务侧无需二次翻译。
 */
export interface TablePaginationState {
  current: number;
  pageSize: number;
  total: number;
}

/**
 * `<Table pagination>` 的配置。
 *
 * 刻意不复用 `PaginationProps`：那边的值型字段全部是 `MaybeAccessor<T>`
 * （独立组件要兼容传值 / getter），而 Table 按 `docs/04 §6.4` **一律传值**，
 * 直接 Pick 会把 accessor 形态漏进 Table 的 API。这里只保留值型字段，
 * 且 `onChange` 不在这里 —— Table 的唯一出口是 `TableProps.onChange`。
 *
 * `total` 只在 `server` 模式有意义：客户端模式数据就在组件手里，恒以
 * 「筛选 + 排序后」的行数为准，传了也忽略，避免出现「页码说有 50 条、
 * 表里只有 12 行」的不一致。服务端模式必须给 `total`，否则兜底用
 * 当前页 `data.length`（页数会算成 1）。
 */
export interface TablePaginationConfig {
  /** 服务端总条数；`server` 模式必给，客户端模式忽略。 */
  total?: number;
  /** 受控当前页；给了点击只发 `onChange`，组件内不保存页码。 */
  current?: number;
  /** 非受控初始页码；只在 setup 期读一次。 @default 1 */
  defaultCurrent?: number;
  /** 受控每页条数。 */
  pageSize?: number;
  /** 非受控初始每页条数。 @default 10 */
  defaultPageSize?: number;
  /** 每页条数候选值；`showSizeChanger` 开启时渲染成原生下拉。 */
  pageSizeOptions?: readonly number[];
  /** 是否显示每页条数切换器。 @default false */
  showSizeChanger?: boolean;
  /** 是否显示快速跳转。 @default false */
  showQuickJumper?: boolean;
  /** 总数文案渲染；拿到的是区间，调用方不必自己算 `(current - 1) * pageSize`。 */
  showTotal?: (total: number, range: readonly [number, number]) => JSX.Element;
}

/** `onChange` 的统一出参；排序 / 筛选 / 分页三者互不覆盖。 */
export interface TableChange {
  /** 当前生效的筛选状态。 */
  filters: TableFilters;
  /** 当前生效的有序排序状态。 */
  sorter: TableSorter;
  /** 完整分页快照；未启用分页（未传 `pagination` 或传 `false`）时为 `undefined`。 */
  pagination: TablePaginationState | undefined;
}

/** 内置筛选下拉的一个选项。 */
export interface TableFilterOption {
  /** 展示文案。 */
  text: string;
  /** 参与匹配的字符串值（与 `dataIndex` 取值的文本化结果比较）。 */
  value: string;
}

/** 自定义筛选面板的上下文；面板通过它读写引擎状态，不另建一份状态。 */
export interface TableFilterDropdownContext {
  /** 当前列 key。 */
  columnKey: string;
  /** 当前列已选中的值。 */
  selectedValues: readonly string[];
  /** 写入选中值；会触发 `onChange`。 */
  setSelectedValues: (values: readonly string[]) => void;
  /** 关闭面板。 */
  confirm: () => void;
  /** 清空当前列筛选。 */
  reset: () => void;
}

/** 自定义筛选面板渲染函数。 */
export type TableFilterDropdown<T extends object> = (
  context: TableFilterDropdownContext,
) => JSX.Element;

/** 行选择模式：复选框多选 / 单选框单选。 */
export type TableSelectionType = 'checkbox' | 'radio';

/**
 * 行选择配置。整体挂在 `rowSelection` 一个 prop 上（对齐 AntD 使用习惯），
 * 而不是散成 `selectedRowKeys` / `onSelectChange` 多个字段 —— 关掉行选择只需
 * 不传这一个 prop，不必逐个清空。
 *
 * 受控优先级与其他状态一致：`selectedRowKeys > defaultSelectedRowKeys > 内部信号`。
 * `radio` 模式不接受多选，选中集合恒收敛为 1 个 key（否则同一 `name` 下会出现
 * 多个 checked 的 radio，DOM 本身非法）。
 */
export interface TableRowSelection<T extends object> {
  /**
   * 选择模式。
   * @default 'checkbox'
   */
  type?: TableSelectionType;
  /**
   * 受控选中行键；给了就不在组件内部保存选择，点击只发 `onChange`。
   * @default undefined
   */
  selectedRowKeys?: readonly string[];
  /**
   * 非受控选中初值；只在 setup 期读一次。
   * @default []
   */
  defaultSelectedRowKeys?: readonly string[];
  /**
   * 选中变化出口。`keys` 是归一后的完整选中集合；`rows` 是按当前 `data`
   * 能解析到的行对象（受控值含视图外 key 时会短于 `keys`）。
   * @default undefined
   */
  onChange?: (keys: readonly string[], rows: readonly T[]) => void;
  /**
   * 行选择禁用判定：返回 `true` 的行不渲染可交互控件、不进全选集合。
   * 只影响选择列，不改行内容与文字颜色（禁用不靠降对比度表达，避免 axe `color-contrast`）。
   * @default undefined
   */
  isRowDisabled?: (row: T, index: number) => boolean;
}

/**
 * 展开行 / 树形数据配置（T5-02）。两者共用一份归一化展开状态：
 * 树形节点的 `children` 与非树形的 `expandedRowRender` 都由这里的键集合驱动。
 *
 * 受控优先级与其他状态一致：`expandedRowKeys > defaultExpandedRowKeys > 内部信号`。
 */
export interface TableExpandable<T extends object> {
  /**
   * 受控展开行键；给了就不在组件内部保存展开态，切换只发 `onExpandedRowsChange`。
   * @default undefined
   */
  expandedRowKeys?: readonly string[];
  /**
   * 非受控展开初值；只在 setup 期读一次。
   * @default []
   */
  defaultExpandedRowKeys?: readonly string[];
  /**
   * 展开态变化出口；`keys` 是归一后的完整展开集合。
   * @default undefined
   */
  onExpandedRowsChange?: (keys: readonly string[]) => void;
  /**
   * 自定义展开内容；给了才渲染展开行。树形节点自身的子行不依赖此函数。
   * @default undefined
   */
  expandedRowRender?: (row: T, index: number) => JSX.Element;
  /**
   * 是否允许展开：返回 `false` 的行不渲染展开触发器。
   * @default undefined
   */
  rowExpandable?: (row: T) => boolean;
}

/** 树形行的层级元信息；与展开后的可见行一一对应。 */
export interface TableRowMeta {
  /** 归一化行键；缺省 `rowKey` 时按可见行序号兜底。 */
  rowKey: string;
  /** 树层级：顶层 0，每下一层 +1。 */
  level: number;
  /** 是否含可展开子行。 */
  hasChildren: boolean;
  /** 本行是否渲染展开触发器。 */
  canExpand: boolean;
}

/**
 * 单元格编辑的配置（T5-03）。编辑态与草稿都收在 `useTableEngine`，视图不建 signal。
 *
 * 受控优先级与行选择一致：`editingCell > defaultEditingCell > 内部信号`。
 * `editingCell` 是「行键 + 列键」的复合地址；传 `undefined` 表示无编辑单元格。
 * 保存 / 取消都经回调出参，Table 不直接改 `data`（数据是调用方的唯一真源）；
 * 与 Form 校验组合时，调用方在 `onSave` 内先 `form.validateFields()` 再决定是否回写。
 */
export interface TableCellAddress {
  /** 行键（与 `rowKeyOf` / 选择态同一口径）。 */
  rowKey: string;
  /** 列键（`key` 归一化后的字符串）。 */
  columnKey: string;
}

/** 单元格保存出参。 */
export interface TableCellSave<T extends object> extends TableCellAddress {
  /** 编辑后的新值（内置编辑控件统一给字符串，自定义控件可给任意值）。 */
  value: unknown;
  /** 编辑前的原始值。 */
  previousValue: unknown;
  /** 所在行对象。 */
  row: T;
  /** 所在行序号（分页 / 树形 / 可见区计算后的视图序号）。 */
  index: number;
}

/**
 * 自定义编辑控件上下文。控件的值 / 写值 / 提交全部走这里，不另建状态。
 * 内置编辑控件是原生 `<input>`（保持「只引 table.css」契约）；需要 Form 校验时
 * 由调用方在 `renderEdit` 内返回 `<Form.Item><Input /></Form.Item>` 并接 `value` / `setValue`。
 */
export interface TableCellEditContext<T extends object> {
  /** 当前编辑值 getter。 */
  value: () => unknown;
  /** 写编辑值（不提交）。 */
  setValue: (value: unknown) => void;
  /** 提交保存。 */
  save: () => void;
  /** 取消编辑。 */
  cancel: () => void;
  /** 当前行对象。 */
  row: T;
  /** 当前行序号。 */
  index: number;
  /** 当前列。 */
  column: import('./table-engine').ResolvedTableColumn<T>;
}

/** 可编辑单元格配置。 */
export interface TableEditable<T extends object> {
  /**
   * 受控编辑单元格地址；给了就不在组件内部保存编辑态，进入 / 退出只回调。
   * @default undefined
   */
  editingCell?: TableCellAddress | undefined;
  /**
   * 非受控编辑初值；只在 setup 期读一次。
   * @default undefined
   */
  defaultEditingCell?: TableCellAddress;
  /** 编辑态变化出口（进入与退出都发；退出时值为 `undefined`）。 */
  onEditingCellChange?: (cell: TableCellAddress | undefined) => void;
  /**
   * 保存出口；调用方在这里做 Form 校验与 `data` 回写。
   * 返回 `false`（含 Promise）表示校验未通过，保留编辑态让用户改值；其余一律关闭。
   */
  onSave?: (change: TableCellSave<T>) => boolean | void | Promise<boolean | void>;
  /** 取消出口，参数是取消前的编辑地址。 */
  onCancel?: (cell: TableCellAddress) => void;
  /**
   * 自定义编辑控件；不传时用内置原生 input + 保存 / 取消按钮。
   * 返回值落在 `<td>` 内，可组合 `<Form.Item>` 做校验。
   * @default undefined
   */
  renderEdit?: (context: TableCellEditContext<T>) => JSX.Element;
}

/**
 * 列设置配置（T5-03）。显隐与顺序都支持受控 / 非受控，变更只发回调，
 * Table 不写 localStorage（SSR-safe）；保存由调用方在回调里完成。
 */
export interface TableColumnSetting {
  /**
   * 受控可见列键；未列出的列隐藏。给了就不在内部保存显隐态。
   * @default undefined
   */
  visibleColumnKeys?: readonly string[];
  /**
   * 非受控可见初值；未给时全部可见。只在 setup 期读一次。
   * @default undefined
   */
  defaultVisibleColumnKeys?: readonly string[];
  /** 显隐变化出口，值是归一后的完整可见列键集合。 */
  onVisibleColumnKeysChange?: (keys: readonly string[]) => void;
  /**
   * 受控列顺序；未列出的列按原顺序排在末尾。
   * @default undefined
   */
  columnOrder?: readonly string[];
  /** 非受控顺序初值；只在 setup 期读一次。 @default undefined */
  defaultColumnOrder?: readonly string[];
  /** 顺序变化出口，值是归一后的完整列键序列。 */
  onColumnOrderChange?: (order: readonly string[]) => void;
}

/** 单列配置。`title` 必填，保证 `<th>` 恒有可访问名称（axe `empty-table-header`）。 */
export interface TableColumn<T extends object> {
  /**
   * 列标识；未传时取 `dataIndex`，再未传时由引擎按列序号生成。
   * @default undefined
   */
  key?: string;
  /**
   * 固定列方向：横向滚动时保持可见。左侧列的偏移按列顺序累加、右侧列按反向累加。
   * 固定列请用数字 `width`（px）以保证偏移可累加；百分比宽度按 0 处理。
   * @default undefined
   */
  fixed?: 'left' | 'right';
  /** 表头文案；同时是 `<th scope="col">` 的可访问名称。 */
  title: string;
  /**
   * 取值字段名。不传时 `render` 收到 `undefined`，由调用方自行从 `row` 取值。
   * @default undefined
   */
  dataIndex?: TableRowKey<T>;
  /**
   * 列宽，写进 `<col>` 的 `style`。数字按 px，字符串原样落地（可用 `20%`）。
   * @default undefined
   */
  width?: number | string;
  /**
   * 水平对齐，同时落到 `<th>` / `<td>` 的 `data-scui-align`。
   * @default 'left'
   */
  align?: TableAlign;
  /**
   * 自定义单元格渲染；给了就不走 `dataIndex` 的默认文本化。
   * @default undefined
   */
  render?: TableCellRender<T>;
  /**
   * 该列单元格可编辑；只在表格级 `editable` 存在时生效。
   * @default false
   */
  editable?: boolean;
  /**
   * 可排序：`true` 用内置确定性比较器，函数则用自定义比较器。
   * 表头点击循环「无 → 升序 → 降序 → 无」。
   * @default undefined
   */
  sorter?: boolean | TableSorterFn<T>;
  /**
   * 内置筛选下拉的选项；与 `filterDropdown` 二选一（同时给时自定义优先）。
   * @default undefined
   */
  filters?: readonly TableFilterOption[];
  /**
   * 筛选模式：单选（radio）或复选（checkbox）。
   * @default 'multiple'
   */
  filterMode?: TableFilterMode;
  /**
   * 自定义筛选面板；通过 context 读写引擎的筛选状态。
   * @default undefined
   */
  filterDropdown?: TableFilterDropdown<T>;
}

/** `<Table>` 入参。原生 div 属性照常透传到滚动容器（`onChange` 被业务协议占用）。 */
export interface TableProps<T extends object> extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'style' | 'onChange'
> {
  /** 列配置；顺序即渲染顺序。 */
  columns: readonly TableColumn<T>[];
  /**
   * 全量数据。
   * @default []
   */
  data?: readonly T[];
  /**
   * 行键字段名；不传时按行序号兜底。
   * @default undefined
   */
  rowKey?: TableRowKey<T>;
  /**
   * 加载态；落到 `data-scui-loading` 与 `aria-busy="true"`。
   * @default false
   */
  loading?: boolean;
  /**
   * 显示外边框与列分隔线。
   * @default false
   */
  bordered?: boolean;
  /**
   * 尺寸（行高档）。
   * @default 'medium'
   */
  size?: TableSize;
  /**
   * 密度（单元格内距档）。
   * @default 'default'
   */
  density?: TableDensity;
  /**
   * 受控排序状态；给了就不在组件内部保存排序，点击只发 `onChange`。
   * @default undefined
   */
  sorter?: TableSorter;
  /**
   * 非受控排序初值；只在 setup 期读一次。
   * @default []
   */
  defaultSorter?: TableSorter;
  /**
   * 受控筛选状态；给了就不在组件内部保存筛选，变更只发 `onChange`。
   * @default undefined
   */
  filters?: TableFilters;
  /**
   * 非受控筛选初值；只在 setup 期读一次。
   * @default {}
   */
  defaultFilters?: TableFilters;
  /**
   * 行选择配置；不传则不渲染选择列。
   * @default undefined
   */
  rowSelection?: TableRowSelection<T>;
  /**
   * 展开行 / 树形数据配置；不传时不渲染展开列与展开触发器。
   * 树形数据按行对象的 `childrenColumnName` 字段逐层展开，子行缩进由 `level` 驱动。
   * @default undefined
   */
  expandable?: TableExpandable<T>;
  /**
   * 树形子节点字段名；仅 `expandable` 存在时生效。
   * @default 'children'
   */
  childrenColumnName?: string;
  /**
   * 树形每层缩进像素；仅树形行生效，写进单元格 `padding-inline-start`。
   * @default 16
   */
  treeIndentSize?: number;
  /**
   * 分页配置；不传或传 `false` 时完全不渲染分页（保持 T3-01~T3-03 的既有 DOM）。
   *
   * 默认关闭是刻意的：Table 的根节点在 T3-06 多了一层 wrapper，但只在启用分页 /
   * 空态 / 加载态时才出现 footer 与占位节点，既有 Demo 与视觉基线因此零改动。
   * @default false
   */
  pagination?: TablePaginationConfig | false;
  /**
   * 统一变更出口；排序 / 筛选 / 分页任一变化都带出完整三参快照。
   * 服务端模式下业务侧可直接拿 `pagination` 拼请求参数，不必自己维护页码。
   * @default undefined
   */
  onChange?: (change: TableChange) => void;
  /**
   * 服务端模式：只把参数交给 `onChange`，**不本地改数据**（行数与原序都不变）。
   * @default false
   */
  server?: boolean;
  /**
   * 允许多列同时排序；默认单列（点新列替换旧列）。
   * @default false
   */
  multipleSorters?: boolean;
  /**
   * 表格无障碍名称。不传时不设 `aria-label`：同页多张表由调用方决定如何区分。
   * @default undefined
   */
  'aria-label'?: string;
  /**
   * 固定行高虚拟滚动配置。给了才启用；未给时保持既有全量渲染与 DOM。
   *
   * 服务端仍输出全量行，客户端 `onMount` 后切换为可见区（R4 合规口径）。
   * 与分页同时启用时，可见区只在当前页数据上计算。
   * @default undefined
   */
  virtual?: VirtualScrollConfig;
  /**
   * 可编辑单元格配置；配合列的 `editable: true` 生效。不传时不渲染任何编辑控件。
   * @default undefined
   */
  editable?: TableEditable<T>;
  /**
   * 列设置配置；给了才渲染列设置入口。保存由调用方在回调里完成（SSR-safe）。
   * @default undefined
   */
  columnSetting?: TableColumnSetting;
  /**
   * 内联样式（字符串形态），落在滚动容器上。
   * @default undefined
   */
  style?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [基础用法](../demos/table-basic.md)：列配置、数据、行键与自定义渲染；第二张表开启加载态，只落状态属性。（源文件 `packages/core/src/components/table/demos/basic.tsx`）
- [边框与尺寸](../demos/table-borders.md)：bordered 开关与三档行高；表头和正文始终共用同一档字号。（源文件 `packages/core/src/components/table/demos/borders.tsx`）
- [列设置](../demos/table-column-setting.md)：显隐与顺序由回调出参，调用方可保存并在下次挂载时回显。（源文件 `packages/core/src/components/table/demos/column-setting.tsx`）
- [CRUD 列表页（查询 / 新增 / 编辑 / 删除）](../demos/table-crud-list.md)：一页真实列表页：Form 查询 + Table 三参 onChange + Modal 新增编辑 + Popconfirm 删除确认 + 静态 message 反馈，四条链路端到端可跑；只组合既有组件，不新增组件或属性。（源文件 `packages/core/src/components/table/demos/crud-list.tsx`）
- [密度档位](../demos/table-density.md)：舒适、默认、紧凑三档单元格内距；密度只改内距，不改变行高与字号。（源文件 `packages/core/src/components/table/demos/density.tsx`）
- [可编辑单元格](../demos/table-editable.md)：点击编辑触发受控链路，保存前走 Form 校验，取消保留原值。（源文件 `packages/core/src/components/table/demos/editable.tsx`）
- [空态与加载态](../demos/table-empty-loading.md)：空数据复用 Empty 占位，加载中复用 Spin 遮罩且分页禁用；两者互斥，切换时表头与列宽不变，不产生布局抖动。（源文件 `packages/core/src/components/table/demos/empty-loading.tsx`）
- [展开行](../demos/table-expandable.md)：点展开按钮显示附加内容，受控与非受控两种模式。（源文件 `packages/core/src/components/table/demos/expandable.tsx`）
- [筛选](../demos/table-filtering.md)：内置下拉、自定义 filterDropdown 与服务端模式；服务端只带出参数，不改动本地数据。（源文件 `packages/core/src/components/table/demos/filtering.tsx`）
- [固定列](../demos/table-fixed-columns.md)：横向滚动时首列与末列保持可见，中间列随滚动移动。（源文件 `packages/core/src/components/table/demos/fixed-columns.tsx`）
- [客户端分页](../demos/table-pagination-client.md)：数据全在前端时，Table 自己按筛选与排序后的结果切页，total 恒等于结果行数；翻页、排序、筛选共用 onChange 一个三参出口。（源文件 `packages/core/src/components/table/demos/pagination-client.tsx`）
- [服务端分页](../demos/table-pagination-server.md)：server 模式表内一行都不切，业务侧拿 onChange.pagination 直接拼请求、回写当前页数据；total 由调用方给出。（源文件 `packages/core/src/components/table/demos/pagination-server.tsx`）
- [单选](../demos/table-selection-radio.md)：单选模式不渲染全选，选中集合恒为一行，表头保留可访问文案。（源文件 `packages/core/src/components/table/demos/selection-radio.tsx`）
- [选择](../demos/table-selection.md)：多选行、全选与半选三态；禁用行不进全选集合，受控值由外部回写。（源文件 `packages/core/src/components/table/demos/selection.tsx`）
- [排序](../demos/table-sorting.md)：单列三态循环、多列累加与受控回写；每次变更都从同一个 onChange 出口带出完整状态。（源文件 `packages/core/src/components/table/demos/sorting.tsx`）
- [树形数据](../demos/table-tree.md)：子行按层级缩进，展开按钮可达。（源文件 `packages/core/src/components/table/demos/tree.tsx`）
- [虚拟滚动与分页](../demos/table-virtual-pagination.md)：每页数据单独计算可见区，页码切换回到首行。（源文件 `packages/core/src/components/table/demos/virtual-pagination.tsx`）
- [虚拟滚动与选择](../demos/table-virtual-selection.md)：滚动后选中状态仍跟随数据行。（源文件 `packages/core/src/components/table/demos/virtual-selection.tsx`）
- [虚拟滚动](../demos/table-virtual.md)：固定行高一万行，挂载后只渲染可见行。（源文件 `packages/core/src/components/table/demos/virtual.tsx`）

## 相关规范

> 规范摘录：`docs/02-架构设计.md` → ### 6.1 命名与 Props


```tsx
export interface ButtonProps
  extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'solid' | 'outline' | 'dashed' | 'text' | 'link';
  /** 语义色，默认 primary（v0.3 / Q16 已定） */
  color?: 'primary' | 'neutral' | 'success' | 'warning' | 'danger';
  size?: 'small' | 'medium' | 'large';
  block?: boolean;
  loading?: boolean;
  icon?: JSX.Element;
  iconPosition?: 'start' | 'end';
  shape?: 'default' | 'round' | 'circle';
  htmlType?: 'button' | 'submit' | 'reset';
}
```

约定：

- 尺寸统一 `small | medium | large`（24 / 32 / 40 px），与 TDesign/AntD 习惯一致。
- 变体统一 `variant` + `color`；表单状态统一 `status: 'error' | 'warning' | 'success'`。
- 继承原生属性；`class` / `style` 合并而不是覆盖。
- `ref` 支持 `HTMLElement` 或回调；不额外发明 `forwardRef`。
- 布尔 prop 用肯定语义：`disabled`、`loading`、`block`、`clearable`、`searchable`。
- 不使用 `isXxx` 前缀；不使用 `onXxxChange` 之外的自定义事件名。
