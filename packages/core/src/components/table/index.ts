/** `solid-craft/table` 子路径入口（T3-01 基座 + T3-02 排序 / 筛选 + T3-03 行选择）。 */
export { Table } from './Table';
export {
  useTableEngine,
  resolveColumns,
  readCell,
  normalizeSorters,
  normalizeSelectedKeys,
  applyFilters,
  applySorters,
} from './table-engine';
export type {
  TableAlign,
  TableCellAddress,
  TableCellEditContext,
  TableCellRender,
  TableCellSave,
  TableChange,
  TableColumn,
  TableColumnSetting,
  TableDensity,
  TableEditable,
  TableExpandable,
  TableFilterDropdown,
  TableFilterDropdownContext,
  TableFilterMode,
  TableFilterOption,
  TableFilters,
  TablePaginationState,
  TableProps,
  TableRowKey,
  TableRowMeta,
  TableRowSelection,
  TableSelectionType,
  TableSize,
  TableSortDirection,
  TableSortState,
  TableSorter,
  TableSorterFn,
} from './types';
export type {
  ResolvedTableColumn,
  TableEngine,
  TableEngineOptions,
  TableState,
} from './table-engine';
export type {
  VirtualRowItem,
  VirtualRows,
  VirtualScrollConfig,
} from '../../primitives/virtual/types';
