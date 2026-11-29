/**
 * `useTableEngine`（T3-01 基座 + T3-02 排序 / 筛选 + T3-03 行选择 + T3-06 分页）：
 * Table 的**单一状态真源**。
 *
 * `docs/04 §5.1` 把「受控状态与内部状态混用」列为 Table 的首要风险，要求统一用
 * `useTableEngine` 管理。本层把全部入参 + 非受控内部信号收敛成**一个** `createMemo`
 * 状态快照：视图只读 `state()`、只调引擎方法，不自己建 signal、不散读 props。
 * 排序 / 筛选 / 行选择 / 筛选面板开合 / 分页全在这里。
 *
 * T3-06 的分页只复用 `Pagination` 引擎导出的 `getPageCount` / `clampPage` /
 * `normalizePositive` / `normalizeTotal` 四个纯函数，**不复制一套页码收敛逻辑**；
 * `PaginationChange` 与 `TablePaginationState` 同形，因此一次分页变更可以原样
 * 放进 `TableChange.pagination`。
 *
 * 受控优先级与 Select 一致（`value > defaultValue > 内部信号`）：
 * `sorter` / `filters` / `rowSelection.selectedRowKeys` 给了就完全受控，
 * 点击只发回调不改内部状态；未给时用 `defaultSorter` / `defaultFilters` /
 * `defaultSelectedRowKeys` 作为内部信号初值。三者互不覆盖，任意一次变更都从
 * 当前 `state()` 快照算出完整新值再发出。
 *
 * `server` 模式只发参数、不本地改数据：`rows` 保持原始顺序与行数，由调用方
 * 按 `onChange` 的参数自行请求并回写 `data`（`docs/04 §5.1` 关键风险第 3 条）。
 *
 * 纯计算、零 DOM 依赖：模块顶层不访问 `window` / `document` / 当前时间，
 * 比较器用确定性码点 / 数值比较而非 `localeCompare`（避免 SSR 与浏览器
 * ICU 差异造成 hydration 差），`renderToString` 两次输出逐字一致。
 */
import { createEffect, createMemo, createSignal, useContext, type Accessor } from 'solid-js';

import { ConfigProviderContext } from '../../config-provider/context';
import type { PaginationChange } from '../pagination';
import {
  clampPage,
  getPageCount,
  normalizePositive,
  normalizeTotal,
} from '../pagination/pagination-engine';
import type {
  TableAlign,
  TableCellAddress,
  TableCellEditContext,
  TableCellSave,
  TableChange,
  TableColumn,
  TableColumnSetting,
  TableDensity,
  TableEditable,
  TableExpandable,
  TableFilterDropdownContext,
  TableFilterMode,
  TableFilters,
  TablePaginationConfig,
  TablePaginationState,
  TableProps,
  TableRowMeta,
  TableSelectionType,
  TableSize,
  TableSortDirection,
  TableSorter,
} from './types';

/** 引擎需要的入参子集；`<Table>` 用 `splitProps` 后直接传入。 */
export type TableEngineOptions<T extends object> = Pick<
  TableProps<T>,
  | 'columns'
  | 'data'
  | 'rowKey'
  | 'loading'
  | 'bordered'
  | 'size'
  | 'density'
  | 'sorter'
  | 'defaultSorter'
  | 'filters'
  | 'defaultFilters'
  | 'rowSelection'
  | 'expandable'
  | 'childrenColumnName'
  | 'treeIndentSize'
  | 'onChange'
  | 'server'
  | 'multipleSorters'
  | 'pagination'
  | 'editable'
  | 'columnSetting'
>;

/** 归一化后的列：`key` / `align` / 能力标记必有值，`width` 统一成 CSS 长度文本。 */
export interface ResolvedTableColumn<T extends object> extends TableColumn<T> {
  key: string;
  align: TableAlign;
  width?: string;
  /** 声明了 `sorter` 且为 `true` 或自定义比较器。 */
  sortable: boolean;
  /** 声明了内置 `filters` 或自定义 `filterDropdown`。 */
  filterable: boolean;
  filterMode: TableFilterMode;
  /** 固定列方向；未声明为 `undefined`（与 CSS `data-scui-fixed` 同源）。 */
  fixed: 'left' | 'right' | undefined;
  /** 固定列 sticky 偏移（px 字符串）；左列按序累加、右列反向累加，非固定列为 `undefined`。 */
  fixedOffset: string | undefined;
  /** 该列是否可编辑（表格级 `editable` 与列级 `editable: true` 同时成立才算）。 */
  editable: boolean;
}

/** 分页的展示配置（非状态），归一后随快照一起给视图，避免视图散读 props。 */
export interface TablePaginationView {
  showSizeChanger: boolean;
  showQuickJumper: boolean;
  showTotal: TablePaginationConfig['showTotal'];
  pageSizeOptions: readonly number[] | undefined;
}

/** 表格状态快照。后续任务的状态字段都加在这里，保持单一真源。 */
export interface TableState<T extends object> {
  columns: readonly ResolvedTableColumn<T>[];
  /** 实际渲染的行（客户端模式已应用筛选 + 排序 + **当前页切片**；服务端模式等于原始数据）。 */
  rows: readonly T[];
  /** 全量行数；筛选 / 分页都不改变它（沿用属性契约登记表的既有语义）。 */
  totalRowCount: number;
  /** 筛选 + 排序后、分页前的行数；客户端模式下它就是分页的 `total`。 */
  viewRowCount: number;
  rowKey: string | undefined;
  loading: boolean;
  bordered: boolean;
  size: TableSize;
  density: TableDensity;
  sorters: TableSorter;
  filters: TableFilters;
  server: boolean;
  multipleSorters: boolean;
  openFilterKey: string | undefined;
  /** 完整分页快照；未启用分页时为 `undefined`，也是 `TableChange.pagination` 的值。 */
  pagination: TablePaginationState | undefined;
  /** 分页展示配置；与 `pagination` 同生同灭。 */
  paginationView: TablePaginationView | undefined;
  /** 视图是否为空（无行且非加载态），供空态占位判断。 */
  empty: boolean;
  /** 展开配置；`undefined` 时不渲染展开列与触发器。 */
  expandable: TableExpandable<T> | undefined;
  /** 树形子节点字段名。 */
  childrenColumnName: string;
  /** 树形每层缩进像素。 */
  treeIndentSize: number;
  /** 当前展开行键集合的只读视图，供行级判定。 */
  expandedKeySet: ReadonlySet<string>;
  /** 行元信息；与 `rows` 一一对应（树形扁平化后仍逐行对齐）。 */
  rowMetas: readonly TableRowMeta[];
  /** 行选择模式；`undefined` 表示未启用（不渲染选择列）。 */
  selectionType: TableSelectionType | undefined;
  /** 当前选中行键（归一后）；radio 模式恒 ≤ 1 项。 */
  selectedKeys: readonly string[];
  /** 选中键集合，供视图 O(1) 判定行选中态。 */
  selectedKeySet: ReadonlySet<string>;
  /** 当前视图内可选中行的键（已排除禁用行）；全选 / 半选的分母。 */
  selectableKeys: readonly string[];
  /** 可选行是否全部选中；没有任何可选行时为 `false`。 */
  allSelected: boolean;
  /** 半选：有可选行已选中但未全选（对应 `aria-checked="mixed"`）。 */
  someSelected: boolean;
  /** 当前编辑单元格地址；`undefined` 表示无编辑态。 */
  editingCell: TableCellAddress | undefined;
  /** 当前编辑草稿值（`unknown`，收窄由视图 / 自定义控件负责）。 */
  editValue: unknown;
  /** 可编辑单元格配置；`undefined` 时不渲染编辑入口。 */
  editable: TableEditable<T> | undefined;
  /** 列设置配置；`undefined` 时不渲染列设置入口。 */
  columnSetting: TableColumnSetting | undefined;
  /** 列设置面板开合（UI 交互态，不进保存）。 */
  columnSettingOpen: boolean;
  /** 当前可见列键（归一后）；未列其中的列被列设置隐藏。 */
  visibleColumnKeys: readonly string[];
  /** 当前列顺序（归一后）；未列出的列按声明顺序排在末尾。 */
  columnOrder: readonly string[];
  /** 全部声明列的 key → 标题；列设置面板要给隐藏列也显示标题。 */
  columnTitles: Record<string, string>;
}

/** 引擎句柄：状态快照 + 行键 / 单元格取值 / 排序筛选 / 行选择的唯一实现。 */
export interface TableEngine<T extends object> {
  state: Accessor<TableState<T>>;
  rowKeyOf: (row: T, index: number) => string;
  cellValue: (row: T, column: ResolvedTableColumn<T>) => unknown;
  cellText: (row: T, column: ResolvedTableColumn<T>) => string;
  toggleSort: (columnKey: string) => void;
  setFilterValues: (columnKey: string, values: readonly string[]) => void;
  setOpenFilterKey: (key: string | undefined) => void;
  filterDropdownContext: (columnKey: string) => TableFilterDropdownContext;
  isRowSelected: (row: T, index: number) => boolean;
  isRowDisabled: (row: T, index: number) => boolean;
  toggleRow: (row: T, index: number) => void;
  toggleAll: () => void;
  /** 展开态判定：按归一化行键，供视图渲染 `aria-expanded` 与展开内容。 */
  isRowExpanded: (rowKey: string) => boolean;
  /** 切换展开键；受控时只发回调，非受控时写内部信号。 */
  toggleExpanded: (rowKey: string) => void;
  /** 横向滚动态；只表达「是否离开原点」，由视图的 scroll 事件写入。 */
  scrolled: Accessor<boolean>;
  setScrolled: (value: boolean) => void;
  /** `Pagination` 的唯一回流口：把同形的 `PaginationChange` 合流成三参快照。 */
  changePagination: (change: PaginationChange) => void;
  /** 进入编辑态：写草稿值并按受控优先级发 `onEditingCellChange`。 */
  startEdit: (cell: TableCellAddress, value: unknown) => void;
  /** 写草稿值（不提交）。 */
  setEditValue: (value: unknown) => void;
  /** 取消编辑：发 `onCancel` 与 editing=undefined。 */
  cancelEdit: () => void;
  /** 提交编辑：发 `onSave`（含前值 / 行对象）与 editing=undefined；不直接改 data。 */
  saveEdit: () => void;
  /** 编辑控件上下文（值 / 写值 / 保存 / 取消全走引擎）。 */
  editContext: (row: T, index: number, column: ResolvedTableColumn<T>) => TableCellEditContext<T>;
  /** 切换列显隐；受控时只发回调，非受控写内部信号。 */
  toggleColumnVisible: (columnKey: string) => void;
  /** 列移动一位（delta = -1 上移 / +1 下移）；受控时只发回调。 */
  moveColumn: (columnKey: string, delta: -1 | 1) => void;
  /** 列设置面板开合。 */
  setColumnSettingOpen: (open: boolean) => void;
}

const widthText = (width: number | string | undefined): string | undefined => {
  if (width === undefined) return undefined;
  return typeof width === 'number' ? `${width}px` : width;
};

/** 未启用展开时复用同一个空集合，避免每次 state 重算都新建 Set。 */
const EMPTY_KEY_SET: ReadonlySet<string> = new Set<string>();

/**
 * 列键归一：`key > dataIndex > col-<序号>`。列设置与编辑态都按这个口径定位列。
 */
export const columnKeyOf = <T extends object>(column: TableColumn<T>, index: number): string =>
  column.key ?? column.dataIndex ?? `col-${index}`;

/**
 * 把列配置补全成视图可直接消费的形态；不修改调用方传入的数组。
 * `editable` 默认按列自身声明，表格级开关在 `applyColumnSetting` 里再合流。
 */
export function resolveColumns<T extends object>(
  columns: readonly TableColumn<T>[],
): readonly ResolvedTableColumn<T>[] {
  const resolved = columns.map((column, index) => ({
    ...column,
    key: columnKeyOf(column, index),
    align: column.align ?? 'left',
    width: widthText(column.width),
    sortable: column.sorter === true || typeof column.sorter === 'function',
    filterable: (column.filters?.length ?? 0) > 0 || column.filterDropdown !== undefined,
    filterMode: column.filterMode ?? 'multiple',
    fixed: column.fixed,
    fixedOffset: undefined as string | undefined,
    editable: column.editable === true,
  }));

  // 固定列 sticky 偏移：只能累加数字 px（百分比宽度没有确定的像素值，按 0 处理）。
  let left = 0;
  for (const column of resolved) {
    if (column.fixed !== 'left') continue;
    column.fixedOffset = `${left}px`;
    left +=
      typeof column.width === 'string' && column.width.endsWith('px')
        ? Number.parseFloat(column.width) || 0
        : 0;
  }
  let right = 0;
  for (let index = resolved.length - 1; index >= 0; index -= 1) {
    const column = resolved[index];
    if (column === undefined || column.fixed !== 'right') continue;
    column.fixedOffset = `${right}px`;
    right +=
      typeof column.width === 'string' && column.width.endsWith('px')
        ? Number.parseFloat(column.width) || 0
        : 0;
  }
  return resolved;
}

/**
 * 列设置的显隐归一（T5-03）：只保留在 `columns` 中实际存在且声明顺序更早的键，
 * 顺序按列声明序，避免受控值里塞未知 key 造成「设置了却看不见」。
 * 未传时返回全部列键（默认全可见）。
 */
export function normalizeVisibleKeys<T extends object>(
  keys: readonly string[] | undefined,
  columns: readonly ResolvedTableColumn<T>[],
): readonly string[] {
  const declared = columns.map((column) => column.key);
  if (keys === undefined) return declared;
  return declared.filter((key) => keys.includes(key));
}

/**
 * 列顺序归一（T5-03）：受控序列里认识的键排前面（按给定顺序），
 * 未列出的列按声明序追加在末尾；丢弃重复与未知键。
 */
export function normalizeColumnOrder<T extends object>(
  order: readonly string[] | undefined,
  columns: readonly ResolvedTableColumn<T>[],
): readonly string[] {
  const declared = columns.map((column) => column.key);
  if (order === undefined) return declared;
  const seen = new Set<string>();
  const head: string[] = [];
  for (const key of order) {
    if (declared.includes(key) && !seen.has(key)) {
      head.push(key);
      seen.add(key);
    }
  }
  return [...head, ...declared.filter((key) => !seen.has(key))];
}

/**
 * 把列设置应用到归一化列上：先按 `order` 重排、再按 `visible` 过滤，最后**基于
 * 可见列重算固定列偏移**（隐藏左侧固定列后，右邻列要补上它的宽度，否则 sticky
 * 会留一道空隙）。表格级 `editable` 在此时合流：只有开关存在且列自身声明可编辑
 * 才真正可编辑，避免只配其中一项就渲染出半套控件。
 */
export function applyColumnSetting<T extends object>(
  columns: readonly ResolvedTableColumn<T>[],
  visibleKeys: readonly string[],
  order: readonly string[],
  editableEnabled: boolean,
): readonly ResolvedTableColumn<T>[] {
  const visibleSet = new Set(visibleKeys);
  const rank = new Map(order.map((key, index) => [key, index]));
  // 必须复制：resolveColumns 单独缓存，原地改 editable / fixedOffset 会让开关
  // 关掉后无法恢复列自身声明的 editable=true，也会污染下一次 state() 重算。
  const ordered = columns
    .filter((column) => visibleSet.has(column.key))
    .map((column) => ({ ...column }))
    .sort((left, right) => (rank.get(left.key) ?? 0) - (rank.get(right.key) ?? 0));

  let left = 0;
  for (const column of ordered) {
    if (column.fixed !== 'left') continue;
    column.fixedOffset = `${left}px`;
    left +=
      typeof column.width === 'string' && column.width.endsWith('px')
        ? Number.parseFloat(column.width) || 0
        : 0;
  }
  let right = 0;
  for (let index = ordered.length - 1; index >= 0; index -= 1) {
    const column = ordered[index];
    if (column === undefined || column.fixed !== 'right') continue;
    column.fixedOffset = `${right}px`;
    right +=
      typeof column.width === 'string' && column.width.endsWith('px')
        ? Number.parseFloat(column.width) || 0
        : 0;
  }
  for (const column of ordered) column.editable = editableEnabled && column.editable;
  return ordered;
}

/**
 * 树形行扁平化（T5-02）：按 `children` 逐层产出可见行与平行元信息。
 * 只展开展开集中的父节点；子节点自身展开不依赖 `expandedRowRender`。
 * 缺省行键统一取**扁平可见序号**（`outRows.length`），与视图层的 `index()`、
 * `rowKeyOf` / 选择态同口径；树形数据应显式传 `rowKey` 以获得稳定键。
 */
export function flattenTreeRows<T extends object>(
  rows: readonly T[],
  expandedKeySet: ReadonlySet<string>,
  childrenColumnName: string,
  rowKey: string | undefined,
  rowExpandable: ((row: T) => boolean) | undefined,
  hasExpandedRender: boolean,
): { rows: readonly T[]; metas: readonly TableRowMeta[] } {
  const outRows: T[] = [];
  const outMetas: TableRowMeta[] = [];
  const visit = (list: readonly T[], level: number): void => {
    for (let index = 0; index < list.length; index += 1) {
      const row = list[index];
      if (row === undefined) continue;
      const key = keyAt(row, outRows.length, rowKey);
      const rawChildren = Reflect.get(row, childrenColumnName);
      const children: readonly T[] = Array.isArray(rawChildren) ? rawChildren : [];
      const hasChildren = children.length > 0;
      const canExpand = rowExpandable?.(row) === false ? false : hasChildren || hasExpandedRender;
      outRows.push(row);
      outMetas.push({ rowKey: key, level, hasChildren, canExpand });
      if (hasChildren && expandedKeySet.has(key)) visit(children, level + 1);
    }
  };
  visit(rows, 0);
  return { rows: outRows, metas: outMetas };
}

/** 从行对象按 `dataIndex` 取值；用 Reflect.get 免掉一次泛型→Record 的类型断言。 */
export function readCell<T extends object>(row: T, dataIndex: string | undefined): unknown {
  if (dataIndex === undefined) return undefined;
  return Reflect.get(row, dataIndex);
}

/**
 * 默认文本化只认原始值；对象 / 数组交给列配置的 `render`，不猜它们的显示格式。
 * 直接对 `unknown` 调 `String()` 会踩 oxlint `no-base-to-string`（产出 `[object Object]`）。
 */
export const toText = (value: unknown): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  return '';
};

/** 排序入参归一：丢掉空 key / 非法方向，并复制一份，避免调用方后续改动穿透进来。 */
export function normalizeSorters(value: TableSorter | undefined): TableSorter {
  if (value === undefined) return [];
  return value
    .filter(
      (item) =>
        item.columnKey.length > 0 && (item.direction === 'asc' || item.direction === 'desc'),
    )
    .map((item) => ({ columnKey: item.columnKey, direction: item.direction }));
}

/**
 * 选中键归一：复制一份。调用方常用 `[...keys, key]` 的写法，但也会直接持有数组
 * 后 `push` / `splice` —— 复制后组件状态不会被外部悄悄改写。
 */
export function normalizeSelectedKeys(value: readonly string[] | undefined): readonly string[] {
  if (value === undefined) return [];
  return [...value];
}

/** 行键推导：`rowKey` 缺省、或取到的文本为空时按行序号兜底（与 `rowKeyOf` 同源）。 */
const keyAt = <T extends object>(row: T, index: number, rowKey: string | undefined): string =>
  rowKey === undefined ? String(index) : toText(readCell(row, rowKey)) || String(index);

/**
 * 确定性比较：数字按数值、其余按文本码点。刻意不用 `localeCompare` —— 中文排序
 * 规则依赖 ICU 版本，服务端与浏览器可能给出不同顺序，进而造成 hydration 差。
 * 需要按拼音 / 业务规则排序的列请传 `sorter: (a, b) => number`。
 */
const compareValues = (a: unknown, b: unknown): number => {
  if (a === b) return 0;
  if (a === undefined || a === null) return -1;
  if (b === undefined || b === null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0;
  const left = toText(a);
  const right = toText(b);
  return left < right ? -1 : left > right ? 1 : 0;
};

/** 按筛选状态过滤行；多列之间是 AND，单列内多值是 OR。 */
export function applyFilters<T extends object>(
  rows: readonly T[],
  filters: TableFilters,
  columns: readonly ResolvedTableColumn<T>[],
): readonly T[] {
  const active = columns.filter((column) => (filters[column.key]?.length ?? 0) > 0);
  if (active.length === 0) return rows;
  return rows.filter((row) =>
    active.every((column) => {
      const selected = filters[column.key] ?? [];
      return selected.includes(toText(readCell(row, column.dataIndex)));
    }),
  );
}

/** 按有序排序状态排序；多列按数组顺序逐个比较，第一个非零结果即定序。 */
export function applySorters<T extends object>(
  rows: readonly T[],
  sorters: TableSorter,
  columns: readonly ResolvedTableColumn<T>[],
): readonly T[] {
  if (sorters.length === 0) return rows;
  const specs: { column: ResolvedTableColumn<T>; direction: TableSortDirection }[] = [];
  for (const sorter of sorters) {
    const column = columns.find((item) => item.key === sorter.columnKey);
    if (column !== undefined && column.sortable) {
      specs.push({ column, direction: sorter.direction });
    }
  }
  if (specs.length === 0) return rows;
  return [...rows].sort((left, right) => {
    for (const spec of specs) {
      const cmp =
        typeof spec.column.sorter === 'function'
          ? spec.column.sorter(left, right)
          : compareValues(
              readCell(left, spec.column.dataIndex),
              readCell(right, spec.column.dataIndex),
            );
      if (cmp !== 0) return spec.direction === 'desc' ? -cmp : cmp;
    }
    return 0;
  });
}

/**
 * 创建 Table 引擎。必须在 Solid 的 owner 内调用（`createMemo` / `createSignal`
 * 需要响应式上下文）。视图只消费返回的句柄，不复制状态。
 */
export function useTableEngine<T extends object>(options: TableEngineOptions<T>): TableEngine<T> {
  /** `pagination={false}` / 不传 = 未启用；用函数读 props，保证后续传入配置也能生效。 */
  const pag = (): TablePaginationConfig | undefined => {
    const value = options.pagination;
    return value === false || value === undefined ? undefined : value;
  };

  // 非受控内部状态只在 setup 期初值化一次；受控模式下这些 signal 不参与 state()。
  const [internalSorters, setInternalSorters] = createSignal<TableSorter>(
    normalizeSorters(options.defaultSorter),
  );
  const [internalFilters, setInternalFilters] = createSignal<TableFilters>({
    ...options.defaultFilters,
  });
  // 筛选面板开合是 UI 交互态，同样收进引擎，避免视图里再长出一个 signal。
  const [openFilterKey, setOpenFilterKey] = createSignal<string | undefined>(undefined);
  // 非受控行选择：只在 setup 期读一次 defaultSelectedRowKeys。
  const [internalSelectedKeys, setInternalSelectedKeys] = createSignal<readonly string[]>(
    normalizeSelectedKeys(options.rowSelection?.defaultSelectedRowKeys),
  );
  // 非受控展开：只在 setup 期读一次 defaultExpandedRowKeys；受控时不参与 state()。
  const [internalExpandedKeys, setInternalExpandedKeys] = createSignal<readonly string[]>(
    normalizeSelectedKeys(options.expandable?.defaultExpandedRowKeys),
  );
  // 横向滚动态：固定列阴影开关，视图 scroll 事件写入，不进 state() 快照。
  const [scrolled, setScrolled] = createSignal(false);
  // 非受控编辑态：只在 setup 期读一次 defaultEditingCell；草稿值进入编辑时写入。
  const [internalEditingCell, setInternalEditingCell] = createSignal<TableCellAddress | undefined>(
    options.editable?.defaultEditingCell,
  );
  const [editValue, setEditValue] = createSignal<unknown>(undefined);
  // 列设置：两个非受控信号只在 setup 期读一次；受控值参与 state()，内部信号不参与。
  const [internalVisibleKeys, setInternalVisibleKeys] = createSignal<readonly string[] | undefined>(
    options.columnSetting?.defaultVisibleColumnKeys === undefined
      ? undefined
      : [...options.columnSetting.defaultVisibleColumnKeys],
  );
  const [internalColumnOrder, setInternalColumnOrder] = createSignal<readonly string[] | undefined>(
    options.columnSetting?.defaultColumnOrder === undefined
      ? undefined
      : [...options.columnSetting.defaultColumnOrder],
  );
  // 列设置面板开合是 UI 交互态，与筛选面板同口径，收在引擎避免视图自建 signal。
  const [columnSettingOpen, setColumnSettingOpen] = createSignal(false);
  // 分页的两个非受控信号；与 Pagination 同口径，初值只在这里读一次。
  const initialPage = pag();
  const [internalPage, setInternalPage] = createSignal(
    normalizePositive(initialPage?.defaultCurrent ?? 1, 1),
  );
  const [internalPageSize, setInternalPageSize] = createSignal(
    normalizePositive(initialPage?.defaultPageSize ?? 10, 10),
  );

  // 全局 density 兜底：在 setup 期读 context（无 Provider 时 useContext 返回
  // undefined，不抛错），在 state memo 内通过 config?.density() 读取以保持响应式。
  // props 显式 density 优先；单一状态真源仍在引擎，视图不散读 props。
  const globalConfig = useContext(ConfigProviderContext);

  // 列归一化单独一层 memo：`<For each={state().columns}>` 按 item 引用做 keyed diff，
  // 若把它塞进 state 的每次重算里，一次筛选点击就会重建整张表头（连筛选面板里的
  // input 一起脱管、焦点丢失）。只有调用方真的换了 columns 才允许重算。
  const columns = createMemo(() => resolveColumns(options.columns ?? []));

  // 列设置单独一层 memo：显隐 / 顺序 / 编辑开关只在配置变化时重算，不随筛选
  // 点击重建整张表头（与 columns() 同一理由：筛选面板里的 input 不能脱管）。
  const displayColumns = createMemo(() => {
    const base = columns();
    const setting = options.columnSetting;
    const visible =
      setting?.visibleColumnKeys === undefined
        ? (internalVisibleKeys() ?? undefined)
        : setting.visibleColumnKeys;
    const order =
      setting?.columnOrder === undefined
        ? (internalColumnOrder() ?? undefined)
        : setting.columnOrder;
    return applyColumnSetting(
      base,
      normalizeVisibleKeys(visible, base),
      normalizeColumnOrder(order, base),
      options.editable !== undefined,
    );
  });

  const state = createMemo<TableState<T>>(() => {
    const resolvedColumns = displayColumns();
    const rawRows = options.data ?? [];
    const sorters =
      options.sorter === undefined ? internalSorters() : normalizeSorters(options.sorter);
    const filters = options.filters === undefined ? internalFilters() : { ...options.filters };
    const server = options.server === true;
    // 判据 4e 锁定这个三元：server 模式只出参数、不本地改数据（行数与顺序都不动）。
    const baseRows = server
      ? rawRows
      : applySorters(applyFilters(rawRows, filters, resolvedColumns), sorters, resolvedColumns);
    const expandable = options.expandable;
    const expandedKeys =
      expandable?.expandedRowKeys === undefined
        ? internalExpandedKeys()
        : normalizeSelectedKeys(expandable.expandedRowKeys);
    const expandedKeySet = new Set(expandedKeys);
    // 树形扁平化：父节点展开后子行进入可见序列；非树形时元信息仍是 1:1 的平铺。
    const flat = flattenTreeRows(
      baseRows,
      expandable === undefined ? EMPTY_KEY_SET : expandedKeySet,
      options.childrenColumnName ?? 'children',
      options.rowKey,
      expandable?.rowExpandable,
      expandable?.expandedRowRender !== undefined,
    );
    const rows = flat.rows;

    // 分页状态复用 Pagination 引擎的四个纯函数收敛，不另写一套页码算法。
    const config = pag();
    const pageSize = normalizePositive(
      config === undefined ? 10 : (config.pageSize ?? internalPageSize()),
      10,
    );
    // 客户端模式数据就在手里，total 恒等于筛选 + 排序后的行数；服务端模式由调用方给。
    // 客户端允许传 total 必然产生「页码说有 50 条、表里只有 12 行」的不一致，故忽略。
    const total =
      config === undefined
        ? rows.length
        : server
          ? normalizeTotal(config.total ?? rows.length)
          : rows.length;
    const current = clampPage(
      config === undefined ? 1 : (config.current ?? internalPage()),
      getPageCount(total, pageSize),
    );
    const pagination: TablePaginationState | undefined =
      config === undefined ? undefined : { current, pageSize, total };
    const start = (current - 1) * pageSize;
    // 服务端模式**不切数据**：调用方按 onChange 的参数请求后回写 data。
    const viewRows =
      pagination === undefined || server ? rows : rows.slice(start, start + pageSize);
    // 元信息跟随同一分页切片，保持与 `viewRows` 一一对应。
    const viewMetas =
      pagination === undefined || server ? flat.metas : flat.metas.slice(start, start + pageSize);
    const paginationView: TablePaginationView | undefined =
      config === undefined
        ? undefined
        : {
            showSizeChanger: config.showSizeChanger === true,
            showQuickJumper: config.showQuickJumper === true,
            showTotal: config.showTotal,
            pageSizeOptions: config.pageSizeOptions,
          };

    const rowSelection = options.rowSelection;
    const selectionType: TableSelectionType | undefined =
      rowSelection === undefined ? undefined : (rowSelection.type ?? 'checkbox');
    const declaredKeys =
      rowSelection?.selectedRowKeys === undefined
        ? internalSelectedKeys()
        : normalizeSelectedKeys(rowSelection.selectedRowKeys);
    // radio 同 name 下只能有一个 checked；受控值给了多个时只认首个，避免非法 DOM。
    const selectedKeys: readonly string[] =
      selectionType === 'radio' ? declaredKeys.slice(0, 1) : declaredKeys;
    const selectedKeySet = new Set(selectedKeys);
    // 全选 / 半选的分母只算「**当前页**且未禁用」的行：表头控件从 T3-03 起就叫
    // 「全选当前页」，分页后拿全量数据当分母会让半选态永远差一票。
    const selectableKeys: string[] = [];
    for (let index = 0; index < viewRows.length; index += 1) {
      const row = viewRows[index];
      if (row === undefined) continue;
      if (rowSelection?.isRowDisabled?.(row, index) === true) continue;
      selectableKeys.push(keyAt(row, index, options.rowKey));
    }
    const selectedSelectableCount = selectableKeys.filter((key) => selectedKeySet.has(key)).length;
    const allSelected =
      selectableKeys.length > 0 && selectedSelectableCount === selectableKeys.length;
    const someSelected = selectedSelectableCount > 0 && !allSelected;
    const loading = options.loading === true;
    const editable = options.editable;
    const columnSetting = options.columnSetting;
    // 受控值只在非 undefined 时覆盖；undefined 既可能是「受控的无编辑态」也可能是
    // 尚未传入，无法区分 —— 因此内部信号**每次**都写（见 commitEditing），回落时
    // 读到的是最新值而不是进入编辑时残留的旧地址。
    const editingCell =
      editable?.editingCell === undefined ? internalEditingCell() : editable.editingCell;
    // 列设置的可见 / 顺序出参按**声明全集**归一，不按已过滤的 displayColumns ——
    // 否则隐藏一列后再次重算会把被隐藏的键永久丢掉，无法再显示回来。
    const declaredColumns = columns();
    const visibleSetting =
      columnSetting?.visibleColumnKeys === undefined
        ? internalVisibleKeys()
        : columnSetting.visibleColumnKeys;
    const orderSetting =
      columnSetting?.columnOrder === undefined ? internalColumnOrder() : columnSetting.columnOrder;
    return {
      columns: resolvedColumns,
      rows: viewRows,
      totalRowCount: rawRows.length,
      viewRowCount: rows.length,
      rowKey: options.rowKey,
      loading,
      bordered: options.bordered === true,
      size: options.size ?? 'medium',
      density: options.density ?? globalConfig?.density() ?? 'default',
      sorters,
      filters,
      server,
      multipleSorters: options.multipleSorters === true,
      openFilterKey: openFilterKey(),
      pagination,
      paginationView,
      empty: viewRows.length === 0 && !loading,
      expandable,
      childrenColumnName: options.childrenColumnName ?? 'children',
      treeIndentSize: options.treeIndentSize ?? 16,
      expandedKeySet,
      rowMetas: viewMetas,
      selectionType,
      selectedKeys,
      selectedKeySet,
      selectableKeys,
      allSelected,
      someSelected,
      editingCell,
      editValue: editValue(),
      editable,
      columnSetting,
      columnSettingOpen: columnSettingOpen(),
      visibleColumnKeys: normalizeVisibleKeys(visibleSetting, declaredColumns),
      columnOrder: normalizeColumnOrder(orderSetting, declaredColumns),
      columnTitles: Object.fromEntries(declaredColumns.map((column) => [column.key, column.title])),
    };
  });

  // 分页双层收敛的第二步：非受控时把越界 / 非法的内部值真正写回合法值。
  // 只有渲染期 clamp 会让内部信号一直脏着，数据恢复后页码又跳回越界值；
  // 受控值归调用方所有，这里不改写（与 Pagination 引擎同口径）。
  createEffect(() => {
    const snapshot = state().pagination;
    const config = pag();
    if (snapshot === undefined || config === undefined) return;
    if (config.current === undefined && internalPage() !== snapshot.current) {
      setInternalPage(snapshot.current);
    }
    if (config.pageSize === undefined && internalPageSize() !== snapshot.pageSize) {
      setInternalPageSize(snapshot.pageSize);
    }
  });

  /**
   * 统一出口：任何一次变更都带出「排序 + 筛选 + 分页」完整三参快照，不互相覆盖。
   * `pagination` 由调用方显式给出而不是从 `state()` 里捞：受控模式下点击第 3 页，
   * 组件内部状态仍是第 1 页，从 state 读会把旧页码发给业务侧。
   */
  const emit = (
    sorters: TableSorter,
    filters: TableFilters,
    pagination: TablePaginationState | undefined,
  ): void => {
    const change: TableChange = { filters, sorter: sorters, pagination };
    options.onChange?.(change);
  };

  /**
   * 筛选变化把页码归一到 1。
   *
   * 服务端模式下 `onChange` 是业务侧唯一的请求参数：筛选把结果从 50 条缩到 3 条时
   * 若仍带旧页码 5，请求会直接落到空页，而 Table 并不知道新的 total，越界收敛
   * 在这里帮不上忙。排序不改变结果集，因此保留当前页。
   *
   * 非受控时同步写回内部信号，否则下一次翻页会从旧基准算起；受控值归调用方，
   * 只把 1 作为「建议页码」带出去，视图仍按调用方给的值显示（与 Pagination
   * 受控语义一致）。
   */
  const resetPageAfterFilter = (
    pagination: TablePaginationState | undefined,
  ): TablePaginationState | undefined => {
    if (pagination === undefined || pagination.current === 1) return pagination;
    if (pag()?.current === undefined) setInternalPage(1);
    return { ...pagination, current: 1 };
  };

  /** `Pagination` 的回流：同形的三字段原样合流，业务侧不再二次翻译。 */
  const changePagination = (change: PaginationChange): void => {
    const current = state();
    const config = pag();
    if (config === undefined) return;
    if (config.current === undefined) setInternalPage(change.current);
    if (config.pageSize === undefined) setInternalPageSize(change.pageSize);
    emit(current.sorters, current.filters, {
      current: change.current,
      pageSize: change.pageSize,
      total: change.total,
    });
  };

  const toggleSort = (columnKey: string): void => {
    const current = state();
    const column = current.columns.find((item) => item.key === columnKey);
    if (column === undefined || !column.sortable) return;
    const existing = current.sorters.find((item) => item.columnKey === columnKey);
    const direction: TableSortDirection | undefined =
      existing === undefined ? 'asc' : existing.direction === 'asc' ? 'desc' : undefined;
    const others = current.multipleSorters
      ? current.sorters.filter((item) => item.columnKey !== columnKey)
      : [];
    const next: TableSorter =
      direction === undefined ? others : [...others, { columnKey, direction }];
    if (options.sorter === undefined) setInternalSorters(next);
    emit(next, current.filters, current.pagination);
  };

  const setFilterValues = (columnKey: string, values: readonly string[]): void => {
    const current = state();
    const next: TableFilters = { ...current.filters };
    if (values.length === 0) delete next[columnKey];
    else next[columnKey] = values;
    if (options.filters === undefined) setInternalFilters(next);
    // 必须取**筛选后**的快照：客户端模式下 total 恒等于筛选后行数，若沿用变化前的
    // current.pagination，业务侧会拿着旧 total 去请求（筛选 12 → 6 条却仍报 12）。
    // 受控 filters 时 state 不重算，total 由调用方回写后自然更新，符合受控语义。
    const after = state();
    emit(after.sorters, next, resetPageAfterFilter(after.pagination));
  };

  const filterDropdownContext = (columnKey: string): TableFilterDropdownContext => ({
    columnKey,
    selectedValues: state().filters[columnKey] ?? [],
    setSelectedValues: (values) => setFilterValues(columnKey, values),
    confirm: () => setOpenFilterKey(undefined),
    reset: () => setFilterValues(columnKey, []),
  });

  /** 行级禁用判定：只读 `rowSelection.isRowDisabled`，不参与状态快照。 */
  const rowDisabled = (row: T, index: number): boolean =>
    options.rowSelection?.isRowDisabled?.(row, index) === true;

  /**
   * 选择变更统一出口：受控时不写内部信号，只回调；`rows` 按当前 `data` 解析，
   * 受控值里含视图外 key 时长度会短于 `keys`（不伪造行对象）。
   */
  const commitSelection = (next: readonly string[]): void => {
    const config = options.rowSelection;
    if (config === undefined) return;
    if (config.selectedRowKeys === undefined) setInternalSelectedKeys(next);
    const keySet = new Set(next);
    const data = options.data ?? [];
    const matched: T[] = [];
    for (let index = 0; index < data.length; index += 1) {
      const row = data[index];
      if (row === undefined) continue;
      if (keySet.has(keyAt(row, index, options.rowKey))) matched.push(row);
    }
    config.onChange?.(next, matched);
  };

  const toggleRow = (row: T, index: number): void => {
    const current = state();
    if (current.selectionType === undefined) return;
    if (rowDisabled(row, index)) return;
    const key = keyAt(row, index, options.rowKey);
    const next: readonly string[] =
      current.selectionType === 'radio'
        ? [key]
        : current.selectedKeys.includes(key)
          ? current.selectedKeys.filter((item) => item !== key)
          : [...current.selectedKeys, key];
    commitSelection(next);
  };

  const toggleAll = (): void => {
    const current = state();
    // 全选只属于 checkbox；radio 语义上不存在「全选一行」。
    if (current.selectionType !== 'checkbox') return;
    const selectable = current.selectableKeys;
    if (selectable.length === 0) return;
    // 只动当前可选集合内的键：视图外残留键与禁用行的旧选中值原样保留，
    // 否则服务端分页下点一次全选就会把别的页选中状态清掉。
    const selectableSet = new Set(selectable);
    const outside = current.selectedKeys.filter((key) => !selectableSet.has(key));
    commitSelection(current.allSelected ? outside : [...outside, ...selectable]);
  };

  const isRowExpanded = (key: string): boolean => state().expandedKeySet.has(key);

  /** 展开变更统一出口：受控时只发回调，非受控时写回内部信号。 */
  const commitExpanded = (next: readonly string[]): void => {
    const config = options.expandable;
    if (config === undefined) return;
    if (config.expandedRowKeys === undefined) setInternalExpandedKeys(next);
    config.onExpandedRowsChange?.(next);
  };

  const toggleExpanded = (key: string): void => {
    const current = state().expandedKeySet;
    commitExpanded(
      current.has(key) ? [...current].filter((item) => item !== key) : [...current, key],
    );
  };

  /** 编辑态统一出口：受控时只发回调，非受控时写回内部信号。 */
  const commitEditing = (cell: TableCellAddress | undefined, value?: unknown): void => {
    const config = options.editable;
    if (config === undefined) return;
    // 内部信号无条件跟随：受控值为 undefined 时 state 会回落到它，若这里按受控
    // 跳过写入，保存 / 取消后 internal 仍是进入编辑时的旧地址，编辑态退不掉。
    setInternalEditingCell(cell);
    if (value !== undefined) setEditValue(value);
    config.onEditingCellChange?.(cell);
  };

  const startEdit = (cell: TableCellAddress, value: unknown): void => {
    commitEditing(cell, value);
  };

  const cancelEdit = (): void => {
    const current = state().editingCell;
    if (current === undefined) return;
    options.editable?.onCancel?.(current);
    commitEditing(undefined);
  };

  const saveEdit = (): void => {
    const current = state();
    const cell = current.editingCell;
    if (cell === undefined) return;
    const config = options.editable;
    if (config === undefined) return;
    const viewIndex = current.rows.findIndex(
      (item, index) => keyAt(item, index, current.rowKey) === cell.rowKey,
    );
    // 行可能已被分页 / 筛选移出视图；此时仍发回调（值与地址完整），行对象兜底为
    // data 中按 key 找到的原始行，避免调用方拿到 undefined 无法回写。
    const source = options.data ?? [];
    const sourceIndex = source.findIndex(
      (item, index) => keyAt(item, index, options.rowKey) === cell.rowKey,
    );
    const sourceRow = source[viewIndex >= 0 ? viewIndex : sourceIndex];
    const column = current.columns.find((item) => item.key === cell.columnKey);
    const change: TableCellSave<T> = {
      ...cell,
      value: editValue(),
      previousValue:
        sourceRow === undefined || column === undefined ? undefined : cellValue(sourceRow, column),
      row: sourceRow as T,
      index: viewIndex >= 0 ? viewIndex : Math.max(0, sourceIndex),
    };
    // onSave 可以是异步校验；返回 false 表示校验未通过，保留编辑态让用户改值。
    // 引擎等结果再决定关闭，避免「校验还没完就退出、错误无处显示」。
    void Promise.resolve(config.onSave?.(change)).then((result) => {
      if (result !== false) commitEditing(undefined);
    });
  };

  const editContext = (
    row: T,
    index: number,
    column: ResolvedTableColumn<T>,
  ): TableCellEditContext<T> => ({
    value: () => state().editValue,
    setValue: (value) => setEditValue(value),
    save: () => saveEdit(),
    cancel: () => cancelEdit(),
    row,
    index,
    column,
  });

  /** 列显隐统一出口：受控时只发回调，非受控写回内部信号。 */
  const commitVisibleKeys = (keys: readonly string[]): void => {
    const config = options.columnSetting;
    if (config === undefined) return;
    const normalized = normalizeVisibleKeys(keys, columns());
    if (config.visibleColumnKeys === undefined) setInternalVisibleKeys(normalized);
    config.onVisibleColumnKeysChange?.(normalized);
  };

  const toggleColumnVisible = (columnKey: string): void => {
    const current = state().visibleColumnKeys;
    const minimalHidden = current.length <= 1 && current.includes(columnKey);
    // 至少保留一列可见：全隐藏会渲染出只有选择 / 展开列的空表，读屏拿不到数据列。
    if (minimalHidden) return;
    commitVisibleKeys(
      current.includes(columnKey)
        ? current.filter((key) => key !== columnKey)
        : normalizeVisibleKeys([...current, columnKey], columns()),
    );
  };

  const commitColumnOrder = (order: readonly string[]): void => {
    const config = options.columnSetting;
    if (config === undefined) return;
    const normalized = normalizeColumnOrder(order, columns());
    if (config.columnOrder === undefined) setInternalColumnOrder(normalized);
    config.onColumnOrderChange?.(normalized);
  };

  const moveColumn = (columnKey: string, delta: -1 | 1): void => {
    const current = [...state().columnOrder];
    const index = current.indexOf(columnKey);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= current.length) return;
    const moved = [...current];
    const item = moved[index];
    if (item === undefined) return;
    moved[index] = moved[target] as string;
    moved[target] = item;
    commitColumnOrder(moved);
  };

  const rowKeyOf = (row: T, index: number): string => keyAt(row, index, state().rowKey);

  const cellValue = (row: T, column: ResolvedTableColumn<T>): unknown =>
    readCell(row, column.dataIndex);

  const cellText = (row: T, column: ResolvedTableColumn<T>): string =>
    toText(cellValue(row, column));

  const isRowSelected = (row: T, index: number): boolean =>
    state().selectedKeySet.has(keyAt(row, index, options.rowKey));

  return {
    state,
    rowKeyOf,
    cellValue,
    cellText,
    toggleSort,
    setFilterValues,
    setOpenFilterKey,
    filterDropdownContext,
    isRowSelected,
    isRowDisabled: rowDisabled,
    toggleRow,
    toggleAll,
    isRowExpanded,
    toggleExpanded,
    scrolled,
    setScrolled,
    changePagination,
    startEdit,
    setEditValue,
    cancelEdit,
    saveEdit,
    editContext,
    toggleColumnVisible,
    moveColumn,
    setColumnSettingOpen,
  };
}
