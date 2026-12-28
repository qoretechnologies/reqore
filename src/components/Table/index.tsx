/* @flow */
import type { IReqoreEffect, TReqoreHexColor } from '../Effect';
import { reqoreMedia } from '../../constants/breakpoints';
import { TReqoreFilterRanking } from '../../helpers/search';
import classNames from 'classnames';
import { size as count, isArray } from 'lodash';
import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useUpdateEffect } from 'react-use';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useMeasuredSize } from '../../hooks/useMeasuredSize';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import {
  ReqoreControlGroup,
  ReqoreMessage,
  ReqoreP,
  ReqorePaginationContainer,
  ReqorePanel,
  useReqoreProperty,
  useReqoreTheme,
} from '../..';
import { TReqorePaginationType, getPagingObjectFromType } from '../../constants/paging';
import { ReqoreSearchEmpty } from '../Message/searchEmpty';
import {
  NO_ITEMS_MESSAGE,
  SEARCH_EMPTY_MESSAGE,
} from '../../constants/emptyState';
import {
  HALF_PADDING_FROM_SIZE,
  ICON_FROM_SIZE,
  RADIUS_FROM_SIZE,
  TABLE_SIZE_TO_PX,
  TOUCH_TARGET_PX,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import { getReadableColorFrom, getSecondaryTextEffect } from '../../helpers/colors';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import { useDragToScroll } from '../../hooks/useDragToScroll';
import { useQueryWithDelay } from '../../hooks/useQueryWithDelay';
import { IReqoreTableControls } from './controls';
import { getTableColumnsPickerItems } from './helpers';
import { IReqoreIntent, IReqoreTooltip, IWithReqoreDestructive } from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import ReqoreButton, { IReqoreButtonProps, TReqoreBadge } from '../Button';
import { IReqoreDropdownItem } from '../Dropdown/list';
import { IReqoreExportModalProps, ReqoreExportModal } from '../ExportModal';
import ReqoreInput, { IReqoreInputProps } from '../Input';
import { NARROW_CONTAINER_BREAKPOINT_PX } from '../../hooks/useNarrowContainer';
import { TReqoreKeyValueTableExportMapper } from '../KeyValueTable';
import { IReqorePanelAction, IReqorePanelProps, IReqorePanelSubAction } from '../Panel';
import { DEFAULT_ACTIONS_MENU_LABEL, IReqoreRowActionShortLabel } from '../RowActionsMenu';
import ReqoreTableBody from './body';
import ReqoreTableHeader, { IReqoreCustomHeaderCellComponent } from './header';
import { IReqoreTableHeaderCellProps } from './headerCell';
import {
  clampZoom,
  fixSort,
  flipSortDirection,
  foldActionsColumns,
  getActionsMenuColumnIds,
  getColumnsCount,
  getExportActions,
  getOnlyShownColumns,
  getRowExpandId,
  getZoomActions,
  getZoomSize,
  hasGroupedColumns,
  hasHiddenColumns,
  flattenColumns,
  prepareColumns,
  floorColumnsAtTheirButtons,
  getRowActionCounts,
  removeInternalData,
  sizeToZoom,
  rankTableDataByQuery,
  sortTableData,
  TReqoreZoom,
} from './helpers';
import { IReqoreTableRowOptions } from './row';
import { useFoldedActionWidths } from './useFoldedActionWidths';
import { smoothScrollBehavior } from '../../hooks/usePrefersReducedMotion';

export type TReqoreTableColumnContent =
  | ((data: IReqoreTableRowData) => any)
  | 'time-ago'
  | `time-ago:${TReqoreIntent}`
  | 'tag'
  | `tag:${TReqoreIntent}`
  | `tag:#${string}`
  | 'title'
  | `title:${TReqoreIntent}`
  | 'text'
  | `text:${TReqoreIntent}`
  | 'number'
  | `number:${TReqoreIntent}`
  | 'boolean'
  | `icon:${IReqoreIconName}`
  | string
  | number;

/**
 * Back to the top, once the table is scrolled: a button floating at the bottom right of the
 * table, over its rows, rather than an action that adds a toolbar row of its own. It is gone
 * again at the top.
 */
const StyledTableScrollTop = styled.div`
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 2;
`;

export interface IReqoreTableColumn extends IReqoreIntent {
  /**
   * The column's id. Every cell drawn for it carries it as `data-reqore-table-column-id`, in each
   * row and in the header, so a host can find a row's cell by its column (a column group's own
   * header, which is no column, carries none). The table's own columns are `selectbox` and
   * `expander`.
   */
  dataId: string;
  show?: boolean;
  enabled?: boolean;
  grow?: 0 | 1 | 2 | 3 | 4;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  resizedWidth?: number;
  align?: 'center' | 'left' | 'right';
  pin?: 'left' | 'right';

  resizable?: boolean;
  sortable?: boolean;
  hideable?: boolean;
  pinnable?: boolean;

  // Users can hide a column if the table size reaches a certain width
  hideBelowWidth?: number;

  filterable?: boolean;
  filterPlaceholder?: string;
  filter?: string | number;

  header?: {
    columns?: IReqoreTableColumn[];
    component?: React.FC<IReqoreTableHeaderCellProps>;
    // Content is the same as react children
    content?: React.ReactNode;
    actions?: IReqoreDropdownItem[];
  } & Omit<IReqoreButtonProps, 'maxWidth' | 'content'>;

  cell?: {
    onClick?: (cellValue: any) => void;
    tooltip?: (cellValue: any) => string | IReqoreTooltip;
    /**
     * What the cell shows: one of the named formats, a value, or a function of
     * the row.
     *
     * A function returning an element is rendered inside a component of the
     * table's own, so the cell survives its column being rebuilt and a function
     * that keeps state keeps it. The one thing that does not survive is
     * REPLACING a stateful `content` with a different one on a live cell: the
     * hooks it calls change identity under the same component, which is the
     * usual hook-order rule. Swap the row's data, not the function.
     *
     * A function that returns `null` or `false` leaves the cell empty. One that
     * returns `undefined` leaves the row's own value, as a column with no
     * `content` draws it.
     */
    content?: TReqoreTableColumnContent;
    /**
     * The row's actions, drawn as buttons in the cell.
     *
     * An action's `label` is drawn in its button, as a button's is. Where a narrow table folds the
     * actions into one menu (see `actionsMenuBelowWidth`), it is the action's name in that menu -
     * its text, or a number; otherwise its string `tooltip`, or its `aria-label` - and a row with
     * only one action keeps it as a button: with an icon, its icon alone in the menu button's
     * square, its label then its tooltip (unless it has one) and its accessible name; with no icon,
     * its `shortLabel` where it has one, else its label, whole - the column is as wide as those
     * words in their button, never wider than it was. A button that draws no label is named by its
     * tooltip's text.
     */
    actions?: (data: IReqoreTableRowData) => TReqoreTableCellAction[];
    /**
     * The table width, in pixels, at or below which a cell with two or more actions shows them as one
     * menu button instead of side by side: the button opens a menu naming each action, and the
     * column narrows to what its cells draw - the button, an action's icon, or a row's one action's
     * words - so the row's content gets the room the buttons took. Measured on
     * the table itself, not the window, so a table in a narrow drawer folds on a wide screen.
     * Defaults to `NARROW_CONTAINER_BREAKPOINT_PX` (480, Reqore's phone width); `0` never folds.
     */
    actionsMenuBelowWidth?: number;
    intent?: TReqoreIntent;
    padded?: 'both' | 'horizontal' | 'vertical' | 'none';
    /**
     * When true, this column's cells wrap their content instead of truncating with ellipsis.
     * Works best with the table-level `wrap` prop (which implies `virtualized={false}`).
     */
    wrap?: boolean;
    /**
     * Maximum height in pixels for this column's cells. When content exceeds this height the cell
     * clips and an inset-shadow overlay with a "Show more" button appears; clicking it expands
     * the cell (and the row) to fit the full content. Overrides the table-level `maxCellHeight`
     * and any row-level `_maxHeight`.
     */
    maxHeight?: number;
  };
}

/**
 * An action in a table cell: a button, with its `label` drawn in it. Any content, as a button's
 * label is, so the actions a page gives a panel, a button group or a row (`IReqorePanelAction`,
 * `IReqoreButtonProps`, `IReqoreEntityRowAction`, `IReqoreSeverityRowAction`) serve its table's
 * cells too. In the menu a narrow table folds the actions into, only text or a number names the
 * action; anything else gives way to its string `tooltip`.
 */
export type TReqoreTableCellAction = Omit<IReqoreButtonProps, 'children' | 'label' | 'rightIcon'> &
  IReqoreRowActionShortLabel &
  // folded into the column's menu, a destructive action is drawn in danger there
  IWithReqoreDestructive & {
    label?: React.ReactNode;
  };

export interface IReqoreTableRowData {
  [key: string]: any;
  _selectId?: string | number;
  /**
   * The row's position in the data as supplied, stamped by the table before it
   * filters or sorts. Read-only; setting it yourself overrides the stamp.
   */
  _reqoreIndex?: number;
  /**
   * Identity for row EXPANSION, when `renderExpandedRow` is in use.
   *
   * Falls back to `_selectId`, then to the row's position in the data as
   * supplied — the position written as `'@position:<index>'`, so that it cannot
   * be mistaken for an id someone actually gave a row. Give this a stable value
   * whenever the table can be sorted or filtered: a rendered position is not
   * identity, so an expansion keyed on one stays with the SLOT rather than
   * with the row.
   */
  _expandId?: string | number;
  _intent?: TReqoreIntent;
  _disabled?: boolean;
  /**
   * An effect the row's cells draw on their words, beside `_intent` and `_disabled`: a row of
   * something just removed, struck through and dimmed (`{ lineThrough: true, opacity: 0.55 }`). It
   * is drawn on each cell's box, so a cell's own content takes what it does not set itself, and a
   * strike and a dimming reach all of it. A pinned cell stays opaque, its content dimmed by its own
   * paint laid over it, and a cell of actions keeps its buttons as they are: an enabled button is
   * never drawn dim. A disabled row is already dimmed, so its `opacity` is not drawn.
   */
  _effect?: TReqoreTableRowEffect;
  /**
   * Per-row override for the cell max-height. Takes precedence over the table-level
   * `maxCellHeight` but is still overridden by a column's `cell.maxHeight`.
   * 0 is no limit: an open row in a table whose others are clamped.
   */
  _maxHeight?: number;
}

/**
 * The parts of an effect a row's cells draw (`_effect`): what it does to words, and the filters and
 * opacity of the cell. Its size, alignment, wrapping and border are the table's own, by column, and
 * a part not named here is not drawn, whatever the object holds.
 */
export const REQORE_TABLE_ROW_EFFECT_KEYS = [
  'spaced',
  'uppercase',
  'weight',
  'italic',
  'underline',
  'lineThrough',
  'tabularNums',
  'color',
  'fontFamily',
  'grayscale',
  'blur',
  'sepia',
  'invert',
  'opacity',
  'brightness',
  'contrast',
  'saturate',
] as const;
export type TReqoreTableRowEffect = Pick<
  IReqoreEffect,
  (typeof REQORE_TABLE_ROW_EFFECT_KEYS)[number]
>;

/** What `renderExpandedRow` is told besides the row. */
export interface IReqoreTableExpandedRowContext {
  /**
   * The row the panel opened from: its element (`.reqore-table-row`, or the root a custom
   * `rowComponent` draws), whose cells carry their column's `data-reqore-table-column-id`. Read it
   * in an effect or a handler, where it is the row as drawn: while the table renders, the row may
   * not be drawn yet, and while the table only asks whether a row has anything to show, it is
   * `null`.
   */
  rowRef: React.RefObject<HTMLElement>;
}

/** What `renderExpandedRow` is told while the table only asks whether a row has anything to show. */
const NO_ROW_DRAWN: IReqoreTableExpandedRowContext = Object.freeze({
  rowRef: Object.freeze({ current: null }),
});

export type IReqoreTableRowClick = (data: IReqoreTableRowData) => void;
export type IReqoreTableData = IReqoreTableRowData[];

export interface IReqoreTableProps extends IReqorePanelProps {
  columns: IReqoreTableColumn[];
  data?: IReqoreTableData;

  width?: number;
  height?: number;
  wrapperSize?: TSizes;

  paging?: TReqorePaginationType<IReqoreTableRowData>;

  /**
   * The table's body (`.reqore-table-body`), the element its rows scroll in, for a host to
   * measure with an observer of its own: its `scrollHeight` is the height the rows take whole,
   * virtualised or not. It is `null` while the table has no rows to draw.
   */
  bodyRef?: React.Ref<HTMLDivElement>;

  sort?: IReqoreTableSort;
  onSortChange?: (sort?: IReqoreTableSort) => void;

  filterable?: boolean;
  filterProps?: (data: IReqoreTableData) => IReqoreInputProps;
  filter?: string | number;
  onFilterChange?: (query: string | number) => void;
  /** Current column searches keyed by column dataId. An empty object clears all column searches. */
  columnFilters?: Record<string, string | number>;
  /** Receives the complete next set when a column search changes or the reader clears it. */
  onColumnFiltersChange?: (filters: Record<string, string | number>) => void;
  /** Label of the action that clears searches when they leave no matching rows. */
  clearFiltersLabel?: string;
  /**
   * How rows that pass the global filter are ordered while a query is active.
   * `'none'` (default) keeps the sorted / arriving order — the filter only narrows.
   * `'relevance'` ranks the matches by the first shown column that matches the query and
   * how well it matches — see `rankTableDataByQuery` — and takes precedence over `sort`
   * while the query is active (the sort decides between equal matches and returns when
   * the box is cleared); a table that is searched by name (a list of connections, jobs,
   * services) wants this.
   */
  filterRanking?: TReqoreFilterRanking;

  exportable?: boolean;

  zoomable?: boolean;
  /** The zoom level the table mounts at, overriding the one `size` implies. */
  defaultZoom?: TReqoreZoom;

  selectable?: boolean;
  /**
   * With paging, the header checkbox selects the rows of the page on screen. Once a whole page is
   * selected, a bar on the table's top edge says so and offers to select every row the search and
   * filters leave, on every page, then to clear the selection. `false` keeps only the page's
   * selection: the bar says what is selected and offers nothing. Default `true`.
   */
  selectAllAcrossPages?: boolean;
  /**
   * The selection bar's words, each built from a count so a translation can choose its plural
   * form (`Intl.PluralRules`, or an i18n library's plural). `selectionPageLabel(n)`: the page's
   * n rows are selected (default `'All 10 rows on this page are selected.'`, and
   * `'The row on this page is selected.'` for one). `selectionAllLabel(n)`: every filtered row
   * is (`'All 30 rows are selected.'`).
   * `selectAllLabel(n)` names the action that selects them (`'Select all 30 rows'`), and
   * `clearSelectionLabel` the one that clears the selection (`'Clear selection'`).
   */
  selectionPageLabel?: (count: number) => React.ReactNode;
  selectionAllLabel?: (count: number) => React.ReactNode;
  selectAllLabel?: (count: number) => string;
  clearSelectionLabel?: string;
  selected?: (string | number)[];
  selectedRowIntent?: TReqoreIntent;
  /**
   * The colour a selected row is marked in: its checkbox filled in it with a soft glow, a wash of
   * it from the row's left edge (gone by 40% of the row) and a 3px bar of it at the edge. Defaults
   * to the theme's `info` intent; a theme that draws `info` without a hue names its own.
   */
  selectionColor?: TReqoreHexColor;
  onSelectedChange?: (selected?: any[]) => void;
  onSelectClick?: (dataId: string | number) => void;
  selectToggleTooltip?: string;
  /**
   * Tooltip on the header select-all/none affordance. Defaults to
   * `'Toggle selection on this page'` when paged and `'Toggle selection on all data'` otherwise.
   */
  selectToggleAllTooltip?: string;
  /**
   * How a row's selection control is drawn. `'checkbox'` (default, since 0.79.0) is a square box,
   * the shape a person expects when the column means "build a set of rows"; `'circle'` is the round
   * glyph the table drew before.
   */
  selectionStyle?: 'circle' | 'checkbox';

  /**
   * Renders the detail panel for an expanded row.
   *
   * Setting it turns the table's rows into expandable ones: an expander column
   * is prepended and each row can open a panel of arbitrary content beneath
   * itself. Return a falsy value for a row that has nothing to show and that
   * row gets no expander.
   *
   * The panel's height is MEASURED, not declared — content can be any height
   * and can change after it opens. `estimatedExpandedRowHeight` is only what a
   * virtualised list assumes for the frame before the first measurement lands.
   *
   * The panel is as wide as the table SHOWS, not as wide as its columns, and
   * stays in view while the columns scroll sideways. Content that lays itself
   * out by its width — wrapping text, a diagram — is therefore laid out for
   * what the reader can see, on a phone as on a desktop.
   */
  renderExpandedRow?: (
    row: IReqoreTableRowData,
    context: IReqoreTableExpandedRowContext
  ) => React.ReactNode;
  /**
   * Rows expanded on first render, when expansion is uncontrolled. Rows are
   * named by their expansion identity — see `_expandId`.
   */
  defaultExpanded?: (string | number)[];
  /** Expanded rows, by `_expandId`. Pass with `onExpandedChange` to control expansion. */
  expanded?: (string | number)[];
  onExpandedChange?: (expanded: (string | number)[]) => void;
  /** Opening a row closes any other. Off by default. */
  expandSingle?: boolean;
  /** Tooltip on a collapsed row's expander. Defaults to `'Show details'`. */
  expandRowTooltip?: string;
  /** Tooltip on an expanded row's expander. Defaults to `'Hide details'`. */
  collapseRowTooltip?: string;
  /**
   * Where the expander goes when rows can open. `'start'` (default) prepends a
   * column with a caret; `'end'` appends one after the last column; `'none'`
   * draws no column at all. A row opens from its own click in every case, so
   * `'none'` is for a table that wants the whole row as the control and nothing
   * in the way of its first column.
   */
  expanderPosition?: 'start' | 'end' | 'none';
  /**
   * Height a virtualised list assumes for a panel it has not measured yet.
   * Only affects the first frame after a row opens. Defaults to 200.
   */
  estimatedExpandedRowHeight?: number;

  striped?: boolean;
  /**
   * Whether rows are divided by a hairline. Default: the opposite of `flat`, as before — a flat
   * table drew neither a panel border nor row dividers. Set it to keep the dividers on a `flat`
   * table (a borderless list that still reads as rows), or to drop them on one that is not.
   */
  rowDividers?: boolean;
  /**
   * The surface behind the table, which a pinned column paints so the cells scrolling under it
   * do not show through. Default: the panel surface, for a table inside a panel. A table drawn
   * straight on the page (a `transparent` table) passes the page's colour, or its pinned columns
   * read as a lighter block over the rows beside them.
   */
  pinnedSurface?: TReqoreHexColor;
  /**
   * What a table says when its search or a column filter has hidden all its rows; the searches
   * follow it on a line of their own. By default the table names them in its sentence, `'Nothing to
   * show for: “invoices”'`, and says `'Try another search, or fewer filters.'` under it; emptied by
   * a filter of the page's own (`filtered`), it says `'Nothing to show. Try another search, or
   * fewer filters.'`.
   */
  emptyMessage?: string;
  /**
   * What a table with no rows says when nothing is searched or filtered: an empty table must not
   * ask the reader to change a search they never made. Defaults to the caller's `emptyMessage`
   * where one is given (it was shown in both cases before), otherwise `'Nothing here yet.'`.
   */
  noItemsMessage?: string;
  /**
   * A filter the page draws itself (its own toolbar, not this table's search or column filters) is narrowing
   * `data`: an empty table then says `emptyMessage`, with the search icon, as it does when its own search emptied
   * it, and not that there is nothing yet (a support queue filtered to empty, say).
   */
  filtered?: boolean;
  showHelp?: boolean;
  showColumnsOptions?: boolean;
  /**
   * Drives the column picker and the export from outside the table, from a page's own toolbar:
   * the result of `useReqoreTableControls()`. The table hands them over and draws neither in its
   * own toolbar (whatever `showColumnsOptions` and `exportable` say), nor a "⋯" just for the
   * column reset, so a table with nothing else in its toolbar starts with its headers. Put the
   * controls' `menuActions` in the page's "⋯".
   */
  controls?: IReqoreTableControls;

  /**
   * Divider label at the top of the "show / hide columns" dropdown.
   * Defaults to `'Show / hide columns'`.
   */
  columnsToggleLabel?: string;
  /**
   * Placeholder rendered on the global filter input. Accepts either a plain
   * string or a builder `(matchedRows) => string`. Defaults to
   * `` (n) => `Search in ${n} items...` ``.
   */
  filterPlaceholder?: string | ((matchedRows: number) => string);
  /**
   * The table width, in pixels, at or below which the built-in search is a button with its icon until it
   * is used: a tap, a click, or Enter or Space on it opens the search field across the table's toolbar,
   * focused, and Escape (or leaving it) closes it again while it is empty. A search that holds text stays
   * open. Measured on the table itself, not the window. In a card on a phone the field took the toolbar
   * from the title, which was squeezed to a letter. Defaults to `NARROW_CONTAINER_BREAKPOINT_PX` (480);
   * `0` never folds it.
   */
  searchFoldsBelowWidth?: number;
  /** The folded search button's name (its accessible name and tooltip). Defaults to `'Search'`. */
  searchToggleLabel?: string;
  /** Tooltip on the "scroll to top" action. Defaults to `'Scroll to top'`. */
  scrollToTopTooltip?: string;
  /** The name of the toolbar's "⋯" (its tooltip and accessible name). Defaults to `'More'`. */
  moreActionsLabel?: string;
  /** Label of the "Reset all" more-menu action. Defaults to `'Reset all'`. */
  resetAllLabel?: string;
  /** Label of the "Help" more-menu action. Defaults to `'Help'`. */
  helpLabel?: string;
  /** Label of the help modal opened by the "Help" action. Defaults to `'Table help'`. */
  helpModalLabel?: string;
  /**
   * Custom body for the help modal opened by the "Help" action. Defaults to
   * the built-in three-bullet English help copy.
   */
  helpContent?: React.ReactNode;

  /**
   * Label of the per-column "Sort ascending" dropdown item. Shown when the
   * column is currently sorted descending. Defaults to `'Sort ascending'`.
   */
  sortAscendingLabel?: string;
  /**
   * Label of the per-column "Sort descending" dropdown item. Shown when the
   * column is currently sorted ascending. Defaults to `'Sort descending'`.
   */
  sortDescendingLabel?: string;
  /** Label of the per-column "Pin left" dropdown item. Defaults to `'Pin left'`. */
  pinLeftLabel?: string;
  /** Label of the per-column "Pin right" dropdown item. Defaults to `'Pin Right'`. */
  pinRightLabel?: string;
  /** Label of the per-column "Hide column" dropdown item. Defaults to `'Hide column'`. */
  hideColumnLabel?: string;
  /** Label of the per-column "Reset size" dropdown item. Defaults to `'Reset size'`. */
  resetSizeLabel?: string;
  /**
   * Divider label before user-supplied header actions in the per-column dropdown.
   * Defaults to `'Other'`.
   */
  otherActionsLabel?: string;
  /**
   * What the button a narrow table folds a row's actions into is called: its accessible name and
   * tooltip (see `cell.actionsMenuBelowWidth`). Defaults to `'Actions'`.
   */
  rowActionsMenuLabel?: string;
  /**
   * Fallback placeholder for the per-column filter input inside the header
   * dropdown, used when a column doesn't set `filterPlaceholder` of its own.
   * Defaults to `'Filter by this column...'`.
   */
  columnFilterPlaceholder?: string;

  /**
   * When `false`, the table renders every row in the DOM instead of virtualizing via react-window.
   * Required when using `wrap` or per-column `cell.wrap` so rows can grow to their tallest cell.
   * Defaults to `true` (virtualized) unless `wrap` is set, in which case it defaults to `false`.
   */
  virtualized?: boolean;

  /**
   * How many rows to render beyond the visible band, above and below, while
   * virtualized.
   *
   * Defaults to **one viewport's worth of rows** (minimum 8), which is what it
   * takes for the table not to go blank during a fast scroll. react-window
   * updates its window from a `setState` in a passive scroll handler, so React
   * commits the new rows *after* the browser has already painted the scrolled
   * container. Whatever the overscan does not cover, the user sees as empty
   * space that fills in a frame later. react-window's own default of 2 rows is
   * ~66px of cover; a single trackpad flick moves several hundred.
   *
   * Raise it if your rows are cheap and you scroll fast; lower it (or pass a
   * small number) if each row is expensive to render and you would rather trade
   * the occasional blank strip for a smaller DOM.
   */
  overscanRowCount?: number;

  /**
   * When `true`, every cell allows natural text flow (no ellipsis truncation) and rows grow to fit
   * the tallest cell. Individual columns can override with `cell.wrap`. Setting this implicitly
   * disables virtualization unless `virtualized` is explicitly set.
   *
   * This is the choice between the two ways a cell can hold more than it has
   * room for, not between containing it and not: a cell ALWAYS contains its
   * content. Left off, a row is one height and each cell shows the one line it
   * has room for, ending in an ellipsis — give the column a `cell.tooltip` (or
   * let the row expand) so the rest is a hover away. Turned on, the row takes
   * the height of its own content and the whole value is on screen, at the cost
   * of virtualisation and of rows that are no longer uniform to scan. Pair it
   * with `maxCellHeight` for the middle: rows grow, but only so far, and a cell
   * with more to say offers "Show more".
   */
  wrap?: boolean;

  /**
   * Default max-height in pixels for every body cell. When content exceeds this height the cell
   * clips and an overlay with a "Show more" button appears; clicking it expands that cell (and
   * the row) to fit the full content. Expansion is one-way — once expanded the cell stays open.
   * Override per-row with `_maxHeight` on the row data or per-column with `cell.maxHeight`; 0 there
   * is no limit. No limit by default.
   */
  maxCellHeight?: number;

  /**
   * Props forwarded to the "Show more" button rendered by the max-height overlay. Use this to
   * customize the button's label, icon, intent, `customTheme`, etc.
   */
  expandHeightButtonProps?: Partial<IReqoreButtonProps>;

  /**
   * Uniform pixel height for every body row. Overrides the size-derived default
   * (e.g. `small` ⇒ 32px). Useful when a column renders multi-line content but
   * you want to keep `virtualized` + `fill` working — set a value tall enough to
   * fit your tallest cell and every row will render at that height.
   *
   * Mutually exclusive with table-level `wrap` / column-level `cell.wrap`, which
   * disable virtualization and let rows grow to fit content individually.
   */
  rowHeight?: number;

  onRowClick?: IReqoreTableRowClick;

  /**
   * Called whenever the body's scroll position crosses the top: `true` once the
   * user scrolls down from the top, `false` again when they return to it. Lets a
   * host collapse surrounding chrome (page header, KPI tiles) while scrolling and
   * restore it at the top. The table already tracks this internally for its
   * "scroll to top" button; this just surfaces the same signal.
   */
  onScrollChange?: (isScrolled: boolean) => void;
  headerCellComponent?: IReqoreCustomHeaderCellComponent;
  /**
   * Typography for every header cell, merged over the table's own default
   * (upper-case, tracked, thick). A per-column `header.effect` still wins. Pass
   * `{ uppercase: false, spaced: 0, weight: 'bold' }` for a sentence-case header.
   */
  headerEffect?: IReqoreEffect;
  /**
   * Whether the column dividers — the resize handles between header cells —
   * are drawn at rest. `false` keeps the handles (columns still resize) but
   * shows them only while the header is hovered, as `minimal` does. Default
   * `true`.
   */
  headerDividers?: boolean;
  /**
   * When a row's action buttons (`cell.actions`) are shown in full. `'always'`
   * (default) draws them as they are; `'hover'` dims them until their row is
   * hovered or holds focus, so a column of three icons per row reads as the
   * quiet affordance it is. On a device that cannot hover they stay in full.
   */
  actionsRevealOn?: 'always' | 'hover';
  /**
   * How the sorted column says so. `'wash'` (default) tints the header cell with the
   * `info` colour; `'arrow'` draws an up / down arrow beside the label and leaves the
   * colour alone — for a table where blue has a meaning of its own (a filter) and
   * sorting narrows nothing.
   */
  sortIndicator?: 'wash' | 'arrow';
  rowComponent?: IReqoreTableRowOptions['rowComponent'];
  bodyCellComponent?: IReqoreTableRowOptions['cellComponent'];
  /**
   * Per-row attribute mapper. Called for each rendered body row with its
   * data + row index; return `className` / `style` / `data-*` / event
   * handlers to spread onto the row `<div>`. Reqore's own baseline
   * `className: 'reqore-table-row'` and its react-window absolute-position
   * `style` are merged in — anything else you return replaces or extends
   * them. Use this instead of `.reqore-table-row:has(...)` selectors when
   * a consumer needs to key row appearance off a data condition.
   *
   * Return `interactive: false` for a row that takes no click — see
   * `IReqoreTableRowPropsMapper` — so a table whose rows open on click can say
   * which of them do not, once, without marking its data.
   */
  getRowProps?: IReqoreTableRowOptions['getRowProps'];

  /**
   * Press and pull the table sideways with the mouse or a pen to scroll it, on its
   * body and on its header alike - for a table wider than its frame, where a plain
   * wheel mouse has no sideways axis. A press that does not move is still a click
   * (a header's sort and options keep working), the click that ends a real drag is
   * not delivered, and a press on a text field is the field's. Off by default.
   *
   * A finger swipes the table either way: the body pans natively, and the header,
   * which is not a scroller of its own, scrolls the body under a sideways swipe.
   */
  dragToScroll?: boolean;

  exportMapper?:
    | TReqoreKeyValueTableExportMapper
    | ((data: unknown[]) => IReqoreExportModalProps['data']);
}

export interface IReqoreTableStyle {
  theme: IReqoreTheme;
  width?: number;
  fill?: number;
  striped?: boolean;
  selectable?: boolean;
  rounded?: boolean;
  flat?: boolean;
}

export interface IReqoreTableSort {
  by: string | ((v: any) => any) | ((v1: any, v2: any) => number);
  thenBy?: string | ((v: any) => any) | ((v1: any, v2: any) => number);
  direction?: 'asc' | 'desc';
}

// The selection bar's English words; a count is written as in English ("1,234").
const SELECTION_COUNT = new Intl.NumberFormat('en-US');
const DEFAULT_SELECTION_PAGE_LABEL = (count: number) =>
  count === 1
    ? 'The row on this page is selected.'
    : `All ${SELECTION_COUNT.format(count)} rows on this page are selected.`;
const DEFAULT_SELECTION_ALL_LABEL = (count: number) =>
  count === 1 ? 'The row is selected.' : `All ${SELECTION_COUNT.format(count)} rows are selected.`;
const DEFAULT_SELECT_ALL_LABEL = (count: number) =>
  count === 1 ? 'Select the row' : `Select all ${SELECTION_COUNT.format(count)} rows`;

/* The selection summary: a quiet line on the table's top edge. Its words are secondary text and its
   action a minimal button, so it says what is selected without drawing the eye from the rows. The
   words and the action share one line where they fit; where they do not, the action wraps under the
   words at its own width, its box on the words' edge. Under a coarse pointer the action is a finger's
   height. */
const StyledTableSelectionBar = styled.div<{ $size: TSizes; $touch: boolean }>`
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  flex-shrink: 0;

  .reqore-table-selection-summary {
    flex: 0 1 auto;
    min-width: 0;
    margin: 0;
  }

  ${({ $size, $touch }) => css`
    column-gap: ${HALF_PADDING_FROM_SIZE[$size]}px;
    padding-bottom: ${HALF_PADDING_FROM_SIZE[$size]}px;

    ${$touch &&
    css`
      .reqore-table-selection-action {
        min-height: ${TOUCH_TARGET_PX}px;
      }
    `}
  `}
`;

const StyledTableWrapper = styled.div`
  /* Only a pointer that can hover dims row actions at rest. The selection checkbox stays visible. */
  @media ${reqoreMedia.hover} {
    &.reqore-table-actions-reveal-hover
      .reqore-table-cell:not([data-reqore-table-column-id='selectbox'])
      .reqore-table-cell-actions {
      opacity: 0.5;
      transition: opacity 0.12s ease;
    }

    &.reqore-table-actions-reveal-hover .reqore-table-row:hover .reqore-table-cell-actions,
    &.reqore-table-actions-reveal-hover .reqore-table-row:focus-within .reqore-table-cell-actions {
      opacity: 1;
    }
  }

  /* A selected row, in the selection colour (\`selectionColor\`): a wash from its left edge, gone by
     40% of the row, under its cells; in the pinned checkbox cell, which paints a surface of its own,
     the wash's start and a 3px bar at the edge; and the checkbox filled, with a soft glow. The
     checkbox is never dimmed with the row's actions: it says what is selected, it is not an action
     waiting for the pointer. A tick in grey on a grey wash was the look nobody could see. */
  .reqore-table-row[data-reqore-table-row-selected] {
    isolation: isolate;
  }
  .reqore-table-row[data-reqore-table-row-selected]::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--reqore-table-selection) 26%, transparent),
      transparent 40%
    );
  }
  .reqore-table-row[data-reqore-table-row-selected]
    .reqore-table-cell[data-reqore-table-column-id='selectbox'] {
    background-image: linear-gradient(
        90deg,
        var(--reqore-table-selection) 0 3px,
        transparent 3px
      ),
      linear-gradient(
        color-mix(in srgb, var(--reqore-table-selection) 26%, transparent),
        color-mix(in srgb, var(--reqore-table-selection) 26%, transparent)
      );
  }
  .reqore-table-row[data-reqore-table-row-selected]
    .reqore-table-cell[data-reqore-table-column-id='selectbox']
    .reqore-icon {
    background: var(--reqore-table-selection);
    border-radius: 4px;
    box-shadow: 0 0 12px 2px color-mix(in srgb, var(--reqore-table-selection) 55%, transparent);
  }
  .reqore-table-row[data-reqore-table-row-selected]
    .reqore-table-cell[data-reqore-table-column-id='selectbox']
    .reqore-icon
    svg {
    color: var(--reqore-table-selection-tick);
    fill: var(--reqore-table-selection-tick);
  }
  display: flex;
  flex-flow: column;
  width: 100%;
  flex: 1;
  overflow: hidden;

  /* dragToScroll: the body says it can be pulled, and while a pull is on, nothing under
     it is selected. Only a body that overflows sideways can be pulled. */
  &.reqore-table-wrapper-draggable .reqore-table-body {
    cursor: grab;
  }
  .reqore-table-dragging {
    cursor: grabbing;
    user-select: none;
  }

  ${({ rounded, size = 'normal' }) => css`
    border-radius: ${rounded === false ? 0 : RADIUS_FROM_SIZE[size]}px;
  `}

  > .reqore-table-header-wrapper:first-child {
    border-top-left-radius: inherit;
    border-top-right-radius: inherit;
    overflow: hidden;
  }
`;

export interface IReqoreTableExportModalProps {
  data: unknown;
  onClose: () => void;
  exportMapper?: IReqoreTableProps['exportMapper'];
}

const ReqoreTableExportModal = ({ data, onClose, exportMapper }) => {
  const fixedData = useMemo(() => {
    let _fixedData = removeInternalData(data);

    if (exportMapper) {
      _fixedData = exportMapper(_fixedData);
    }

    return _fixedData;
  }, [data, exportMapper]);

  return <ReqoreExportModal data={fixedData} onClose={onClose} />;
};

/** Tells the table which selectable rows the page on screen holds, when they change. */
const ReportPageRows = ({
  rows,
  onChange,
}: {
  rows: IReqoreTableRowData[];
  onChange: (selectIds: (string | number)[]) => void;
}) => {
  const ids = rows
    .filter((row) => !row._disabled)
    .map((row) => row._selectId)
    .filter((selectId): selectId is string | number => selectId !== undefined && selectId !== null);
  const key = JSON.stringify(ids);
  useEffect(() => {
    onChange(JSON.parse(key));
  }, [key, onChange]);
  return null;
};

const ReqoreTable = ({
  className,
  height,
  width,
  columns,
  data = [],
  sort,
  onSortChange,
  selectable,
  selectAllAcrossPages = true,
  selectionPageLabel = DEFAULT_SELECTION_PAGE_LABEL,
  selectionAllLabel = DEFAULT_SELECTION_ALL_LABEL,
  selectAllLabel = DEFAULT_SELECT_ALL_LABEL,
  clearSelectionLabel = 'Clear selection',
  selected,
  onSelectedChange,
  selectToggleTooltip,
  onRowClick,
  onScrollChange,
  striped,
  rowDividers,
  pinnedSurface,
  selectedRowIntent = 'info',
  selectionColor,
  size = 'normal',
  wrapperSize = 'normal',
  intent,
  fill,
  filterable,
  zoomable,
  defaultZoom,
  filter = '',
  actions = [],
  onFilterChange,
  columnFilters,
  onColumnFiltersChange,
  clearFiltersLabel = 'Clear filters',
  filterProps,
  filterRanking = 'none',
  emptyMessage: emptyMessageProp,
  noItemsMessage: noItemsMessageProp,
  filtered: filteredByPage,
  headerCellComponent,
  headerEffect,
  bodyRef,
  headerDividers = true,
  actionsRevealOn = 'always',
  sortIndicator = 'wash',
  rowComponent,
  bodyCellComponent,
  getRowProps,
  onSelectClick,
  paging,
  exportable,
  exportMapper,
  showHelp,
  showColumnsOptions,
  controls,
  virtualized,
  wrap,
  maxCellHeight,
  expandHeightButtonProps,
  rowHeight,
  overscanRowCount,
  selectToggleAllTooltip = paging ? 'Toggle selection on this page' : 'Toggle selection on all data',
  selectionStyle = 'checkbox',
  renderExpandedRow,
  defaultExpanded,
  expanded,
  onExpandedChange,
  expandSingle,
  expandRowTooltip = 'Show details',
  collapseRowTooltip = 'Hide details',
  expanderPosition = 'start',
  estimatedExpandedRowHeight = 200,
  columnsToggleLabel = 'Show / hide columns',
  filterPlaceholder,
  searchFoldsBelowWidth = NARROW_CONTAINER_BREAKPOINT_PX,
  searchToggleLabel = 'Search',
  scrollToTopTooltip = 'Scroll to top',
  resetAllLabel = 'Reset all',
  moreActionsLabel = 'More',
  helpLabel = 'Help',
  helpModalLabel = 'Table help',
  helpContent,
  sortAscendingLabel = 'Sort ascending',
  sortDescendingLabel = 'Sort descending',
  pinLeftLabel = 'Pin left',
  pinRightLabel = 'Pin Right',
  hideColumnLabel = 'Hide column',
  resetSizeLabel = 'Reset size',
  otherActionsLabel = 'Other',
  rowActionsMenuLabel = DEFAULT_ACTIONS_MENU_LABEL,
  columnFilterPlaceholder = 'Filter by this column...',
  dragToScroll = false,
  ...rest
}: IReqoreTableProps) => {
  const mainTableRef = useRef<HTMLDivElement>(null);
  // the body is drawn with the table's own ref and the host's, when it gives one
  const { setRef: setBodyRef } = useCombinedRefs<HTMLDivElement>(mainTableRef, bodyRef);
  const mainHeaderRef = useRef<HTMLDivElement>(null);

  // The body is the table's sideways scroller. The header is scrolled WITH it (the body
  // syncs it) but is not a scroller itself, so a gesture on the header has to scroll
  // the body: a finger always (the browser cannot pan an element that does not
  // overflow-scroll), the mouse when `dragToScroll` asks for it.
  useDragToScroll({
    scrollRef: mainTableRef,
    mouse: dragToScroll,
    draggingClass: 'reqore-table-dragging',
  });
  useDragToScroll({
    scrollRef: mainTableRef,
    handleRef: mainHeaderRef,
    mouse: dragToScroll,
    touch: true,
    draggingClass: 'reqore-table-dragging',
  });

  const hasColumnWrap = useMemo(() => {
    const walk = (cols: IReqoreTableColumn[]): boolean =>
      cols.some((column) => {
        if (column.header?.columns) {
          return walk(column.header.columns);
        }
        return column.cell?.wrap === true;
      });
    return walk(columns);
  }, [columns]);

  const shouldVirtualize = virtualized ?? !(wrap || hasColumnWrap);

  useEffect(() => {
    if ((wrap || hasColumnWrap) && virtualized === true) {
      // eslint-disable-next-line no-console
      console.warn(
        '[ReqoreTable] `wrap` / `cell.wrap` has no visual effect when `virtualized` is explicitly true — FixedSizeList enforces fixed row height. Drop `virtualized={true}` or disable wrapping.'
      );
    }
  }, [wrap, hasColumnWrap, virtualized]);

  useEffect(() => {
    if (!shouldVirtualize && rowHeight !== undefined) {
      // eslint-disable-next-line no-console
      console.warn(
        '[ReqoreTable] `rowHeight` has no effect on a table that renders every row — each row takes the height of its content (`wrap` / `cell.wrap` / `virtualized={false}`). Drop `rowHeight`, or let the table virtualize.'
      );
    }
  }, [shouldVirtualize, rowHeight]);

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  // Live height of the header (column labels + the filter row when present). When
  // the table `fill`s its container the virtualized body must leave room for this
  // header; otherwise the body is sized to the whole container and its last rows
  // overflow under the wrapper and get clipped (you can still scroll to them).
  const [headerHeight, setHeaderHeight] = useState<number>(0);
  const [_data, setData] = useState<IReqoreTableData>(data || []);
  const [_sort, setSort] = useState<IReqoreTableSort | undefined>(fixSort(sort));
  const [_selected, setSelected] = useState<(string | number)[]>(selected || []);
  const [columnModifiers, setColumnModifiers] = useState<{
    [dataId: string]: { [modifier: string]: any };
  }>({});
  const [_internalColumns, setColumns] = useState<IReqoreTableColumn[]>(columns);
  const [zoom, setZoom] = useState<number>(clampZoom(defaultZoom ?? sizeToZoom[size]));
  // The size the table actually paints at. `zoom` is the size as a number so the zoom
  // control can step it; this is that number back as a size, for every size there is.
  const zoomSize = getZoomSize(zoom);
  const [showExportModal, setShowExportModal] = useState<'full' | 'current' | undefined>(undefined);
  const theme = useReqoreTheme('main', rest.customTheme, intent);
  // The selection colour and the tick drawn on it, for the wrapper's selected-row rules.
  const selectionColorValue = selectionColor ?? theme.intents.info;
  const selectionStyleVars = useMemo(
    () =>
      ({
        '--reqore-table-selection': selectionColorValue,
        '--reqore-table-selection-tick': getReadableColorFrom(selectionColorValue),
      }) as React.CSSProperties,
    [selectionColorValue]
  );
  // the select-all action, drawn in the selection colour
  const selectionSummaryEffect = useMemo(() => getSecondaryTextEffect(theme, 0.7), [theme]);

  const addModal = useReqoreProperty('addModal');
  // Measure only the table wrapper, not the full panel content. Pagination
  // controls are siblings of this wrapper and consume their own flex space;
  // measuring the panel would include them and make a filled body overflow
  // behind the controls.
  // Read before the first paint (`useMeasuredSize`): measured only by an observer, the first frame
  // was drawn 0px wide, without any `hideBelowWidth` column, and the columns appeared a frame later.
  const [wrapperRef, sizes] = useMeasuredSize<HTMLDivElement>();

  // Track the header's height so a filled body can subtract it (see `headerHeight`).
  // A ResizeObserver keeps it correct when the filter row appears/disappears or
  // the header wraps. Only needed while `fill` is on.
  //
  // `sizes.height` is in the deps on purpose: the header ref isn't always mounted
  // on the first run (e.g. when the table is wrapped in a pagination container),
  // so re-running once the container has been measured guarantees we pick the
  // header up and set a non-zero height — otherwise the body keeps the full
  // container height and its last rows scroll out of reach under the wrapper.
  useEffect(() => {
    const element = mainHeaderRef.current;
    if (!fill || !element || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fill, sizes.height]);
  const { query, preQuery, setQuery, setPreQuery } = useQueryWithDelay(
    filter.toString(),
    300,
    onFilterChange
  );
  // `filter` is the query whenever the caller changes it. It used to seed the query once,
  // so a page that set or cleared the search from outside (a figure, a link, "Clear
  // filters") changed nothing after the first render.
  useUpdateEffect(() => {
    const next = filter.toString();
    setPreQuery(next);
    setQuery(next);
  }, [filter]);
  const normalizedQuery = useMemo(() => query.toString().toLowerCase(), [query]);

  // Column filters live in `columnModifiers` once the user edits them, and on the column
  // itself when supplied as config — `prepareColumns` merges the two, modifier winning.
  //
  // This deliberately walks `_internalColumns` rather than `finalColumns`: the selectbox
  // column `finalColumns` injects is `filterable: false` and carries no filter, so it cannot
  // contribute here, and reading `finalColumns` would make the filtered data depend on the
  // select-all icon — a cycle, since the icon is derived from the filtered data.
  const leaves = useMemo(() => flattenColumns(_internalColumns), [_internalColumns]);
  const filters = useMemo(() => {
    const active: Record<string, string | number> = {};
    for (const column of leaves) {
      const id = column.dataId;
      const value = columnFilters === undefined
        ? columnModifiers[id]?.filter ?? column.filter
        : columnFilters[id];
      if (value !== undefined && value !== null && value !== '') active[id] = value;
    }
    return active;
  }, [leaves, columnModifiers, columnFilters]);

  const normalizedFilters = useMemo(
    () =>
      Object.entries(filters).map(([filterKey, filterValue]) => [
        filterKey,
        filterValue.toString().toLowerCase(),
      ]),
    [filters]
  );
  /* The search sentence only while a search or a column filter is what emptied the table: an empty table
     told a reader to change a search they never typed. */
  const narrowed =
    !!filteredByPage ||
    normalizedQuery.length > 0 ||
    normalizedFilters.some(([, filterValue]) => filterValue !== '');
  const emptyText = narrowed
    ? (emptyMessageProp ?? SEARCH_EMPTY_MESSAGE)
    : (noItemsMessageProp ?? emptyMessageProp ?? NO_ITEMS_MESSAGE);
  // A search the reader typed, or a column filter: the table names them (a page's own filter it cannot)
  const namesSearches = normalizedQuery.length > 0 || normalizedFilters.length > 0;

  const transformedData = useMemo(() => {
    const hasQuery = normalizedQuery.length > 0;

    /* Carry each row's position in the ORIGINAL data alongside it, rather than
       ON it, through both filters.

       The position is the last-resort expansion identity: unlike a rendered-row
       position it survives sorting and filtering, so a row supplying neither
       `_expandId` nor `_selectId` keeps its own panel open rather than handing
       it to whoever lands in that slot next.

       It must not reach the row until AFTER the global query has run. That
       filter matches against `JSON.stringify(datum)`, so an index written onto
       the row is searchable text: a table filtered by "1" started matching the
       row at index 1 whatever it contained. Stamping after filtering keeps the
       query looking only at the data the caller supplied. */
    const positioned = _data.map((datum, index) => ({ datum, index }));

    // Filter by global query
    let filtered = hasQuery
      ? positioned.filter(({ datum }) =>
          JSON.stringify(datum).toLowerCase().includes(normalizedQuery)
        )
      : positioned;

    // Filter by column filters
    filtered = filtered.filter(({ datum }) => {
      return normalizedFilters.every(([filterKey, filterValue]) => {
        const datumValue = datum[filterKey as string];

        return datumValue?.toString().toLowerCase().includes(filterValue);
      });
    });

    const filteredData = filtered.map(({ datum, index }) =>
      datum._reqoreIndex === undefined ? { ...datum, _reqoreIndex: index } : datum
    );

    // `_sort` always carries a direction; only a `by` is a chosen sort.
    const sortedData = _sort?.by ? sortTableData(filteredData, _sort) : filteredData;

    // Opted-in relevance takes precedence over the sort while the box has text:
    // the reader asked for a thing by name and expects the rows called that
    // first, not wherever the sort put them. Nearly every table carries a
    // default sort (a list page persists "name, A-Z"), so "the sort wins" would
    // mean the opt-in never applies where it is wanted. The sorted order still
    // decides between equally good matches, and returns when the box is cleared.
    return hasQuery && filterRanking === 'relevance'
      ? rankTableDataByQuery(sortedData, normalizedQuery, _internalColumns)
      : sortedData;
  }, [_data, _sort, normalizedFilters, normalizedQuery, filterRanking, _internalColumns]);

  /**
   * Which rows are open. Uncontrolled by default (`defaultExpanded` seeds it),
   * controlled when the caller passes `expanded` — the same shape `selected`
   * uses, so a consumer does not learn a second convention for the same idea.
   */
  const [_expanded, _setExpanded] = useState<(string | number)[]>(defaultExpanded ?? []);
  const activeExpanded = expanded ?? _expanded;

  /** A row's expansion identity. See `_expandId` and `getRowExpandId`. */
  const getExpandId = useCallback(
    (row: IReqoreTableRowData): string | number => getRowExpandId(row),
    []
  );

  const handleExpandClick = useCallback(
    (expandId: string | number) => {
      const isOpen = activeExpanded.some((id) => id.toString() === expandId.toString());
      const next = isOpen
        ? activeExpanded.filter((id) => id.toString() !== expandId.toString())
        : expandSingle
          ? [expandId]
          : [...activeExpanded, expandId];

      if (expanded === undefined) {
        _setExpanded(next);
      }

      onExpandedChange?.(next);
    },
    [activeExpanded, expandSingle, expanded, onExpandedChange]
  );

  const selectableData = useMemo(
    // Existing unpaged tables use a selection ID alone to opt a row into bulk actions.
    () => transformedData.filter((row) => row._selectId != null && (!paging || !row._disabled)),
    [transformedData, paging]
  );

  const activeSelected = selected ?? _selected;
  // The pagination container owns the page boundaries. The header acts only on its current page.
  const [pageSelectIds, setPageSelectIds] = useState<(string | number)[] | undefined>();
  const pageSelectSet = useMemo(
    () => (paging && pageSelectIds ? new Set(pageSelectIds) : undefined),
    [paging, pageSelectIds]
  );
  const visibleSelectableData = useMemo(
    () =>
      pageSelectSet
        ? selectableData.filter((datum) => pageSelectSet.has(datum._selectId!))
        : selectableData,
    [pageSelectSet, selectableData]
  );
  const activeSelectSet = useMemo(() => new Set(activeSelected), [activeSelected]);
  const selectedQuant = useMemo<'all' | 'none' | 'some'>(() => {
    if (pageSelectSet) {
      const selectedOnPage = visibleSelectableData.filter((datum) =>
        activeSelectSet.has(datum._selectId!)
      ).length;
      if (!selectedOnPage) {
        return 'none';
      }
      return selectedOnPage === count(visibleSelectableData) ? 'all' : 'some';
    }
    if (!activeSelected.length) {
      return 'none';
    }

    return activeSelected.length === count(selectableData) ? 'all' : 'some';
  }, [activeSelected, activeSelectSet, pageSelectSet, selectableData, visibleSelectableData]);
  const box = selectionStyle === 'checkbox';
  const showPageSelection =
    selectable && !!pageSelectSet && selectedQuant === 'all' &&
    visibleSelectableData.length < selectableData.length;
  const allFilteredSelected = useMemo(
    () => !!showPageSelection && selectableData.every((row) => activeSelectSet.has(row._selectId!)),
    [showPageSelection, selectableData, activeSelectSet]
  );
  const selectedIcon = useMemo(() => {
    switch (selectedQuant) {
      case 'all':
        return box ? 'CheckboxLine' : 'CheckboxCircleLine';
      case 'some':
        return box ? 'CheckboxIndeterminateLine' : 'IndeterminateCircleLine';
      default:
        return box ? 'CheckboxBlankLine' : 'CheckboxBlankCircleLine';
    }
  }, [selectedQuant, box]);

  const updateSelected = useCallback(
    (
      next:
        | (string | number)[]
        | ((current: (string | number)[]) => (string | number)[])
    ) => {
      const nextSelected = typeof next === 'function' ? next(activeSelected) : next;

      if (selected === undefined) {
        setSelected(nextSelected);
      }
      onSelectedChange?.(nextSelected);
    },
    [activeSelected, onSelectedChange, selected]
  );

  const handleSortChange = useCallback((by: string) => {
    setSort((currentSort: IReqoreTableSort) => {
      const newSort: IReqoreTableSort = { ...currentSort };

      newSort.by = by;
      newSort.direction =
        currentSort.by === by ? flipSortDirection(currentSort.direction) : currentSort.direction;

      return newSort;
    });
  }, []);

  const handleSelectClick = useCallback(
    (selectId: string | number) => {
      if (onSelectClick) {
        onSelectClick(selectId);
        return;
      }

      updateSelected((current) => current.includes(selectId)
        ? current.filter((id) => id !== selectId)
        : [...current, selectId]
      );
    },
    [onSelectClick, updateSelected]
  );

  const handleAcrossPagesClick = useCallback(() => {
    updateSelected(allFilteredSelected ? [] : selectableData.map((row) => row._selectId!));
  }, [allFilteredSelected, selectableData, updateSelected]);

  const handleToggleSelectClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (paging && !pageSelectSet) {
        return;
      }
      if (pageSelectSet) {
        // the page's rows only: what is selected on other pages stays selected
        const elsewhere = activeSelected.filter((selectId) => !pageSelectSet.has(selectId));
        if (selectedQuant === 'all') {
          updateSelected(elsewhere);
          return;
        }
        updateSelected([
          ...elsewhere,
          ...visibleSelectableData
            // with the meta key held, the page's selection is reversed
            .filter((datum) => !(e.metaKey && activeSelectSet.has(datum._selectId!)))
            .map((datum) => datum._selectId!),
        ]);
        return;
      }
      switch (selectedQuant) {
        case 'none':
        case 'some': {
          const nextSelected: (string | number)[] = selectableData
            .filter((datum) => !(e.metaKey && activeSelectSet.has(datum._selectId!)))
            .map((datum) => datum._selectId);

          updateSelected(nextSelected);
          break;
        }
        default: {
          updateSelected([]);
          break;
        }
      }
    },
    [
      activeSelected,
      activeSelectSet,
      paging,
      pageSelectSet,
      selectableData,
      selectedQuant,
      updateSelected,
      visibleSelectableData,
    ]
  );

  /* A narrow table folds each row's actions into one menu button (see
     `cell.actionsMenuBelowWidth`), and the column narrows to what its cells draw. Which columns fold
     changes only when the table crosses a threshold: the list is kept by its contents - its JSON,
     which no column id can make ambiguous - so a resize does not rebuild the columns on every
     pixel. Read from the caller's columns: the select box and the expander are the table's own,
     hold one action each, and never fold. */
  const actionsMenuColumnIdsKey = useMemo(
    () => JSON.stringify(getActionsMenuColumnIds(_internalColumns, sizes.width)),
    [_internalColumns, sizes.width]
  );
  const actionsMenuColumnIds = useMemo<string[]>(
    () => JSON.parse(actionsMenuColumnIdsKey),
    [actionsMenuColumnIdsKey]
  );
  // A finger needs a bigger button than a mouse: the column, and the rows, make room for one.
  const touch = useReqoreProperty('isHoverCapable') === false;
  /* A folded column is as wide as what its cells draw: the square for a menu or an icon, and a row's
     one action with no icon its words - its short label, or its label - whole in their button.
     Measured over the table's rows, not the ones on screen, so the width holds as they
     scroll and page. */
  const { widths: foldedTextWidths, probe: foldedActionsProbe } = useFoldedActionWidths(
    _internalColumns,
    actionsMenuColumnIds,
    transformedData,
    zoomSize
  );

  /* How many buttons a row draws in each of the caller's columns of actions: such a column is never
     narrower than them (`floorColumnsAtTheirButtons`). Read from the caller's columns: the select box
     and the expander are the table's own, and hold one button each. */
  const rowActionCounts = useMemo(
    () => getRowActionCounts(_internalColumns, transformedData),
    [_internalColumns, transformedData]
  );

  const finalColumns = useMemo(() => {
    const fullColumns = [..._internalColumns];

    if (selectable) {
      fullColumns.unshift({
        dataId: 'selectbox',
        /* The room its checkbox button needs at the table's size: 20px and the icon. This
           is the width the column was always drawn at, when a set width still had its header
           icon's room added to it. A set width is now the width, so the column says it in
           full; a bare 20px cut every row's checkbox in half while its header grew to fit. */
        width: 20 + ICON_FROM_SIZE[zoomSize],
        sortable: false,
        hideable: false,
        filterable: false,
        resizable: false,
        pin: 'left',
        pinnable: false,
        align: 'center',

        header: {
          icon: selectedIcon,
          tooltip: selectToggleAllTooltip,
          onClick: handleToggleSelectClick,
        },

        cell: {
          padded: 'none',
          actions: ({ _selectId }) => [
            {
              tooltip: selectToggleTooltip,
              flat: true,
              transparent: true,
              icon: _selectId == null
                ? 'Forbid2Line'
                : activeSelected.some((s) => s.toString() === _selectId.toString())
                ? box
                  ? 'CheckboxLine'
                  : 'CheckboxCircleLine'
                : box
                ? 'CheckboxBlankLine'
                : 'CheckboxBlankCircleLine',
              intent: _selectId == null ? 'muted' : undefined,
              onClick: _selectId != null ? () => handleSelectClick(_selectId) : undefined,
            },
          ],
        },
      });
    }

    /* Unshifted AFTER the select box so it ends up to its LEFT. The expander is
       about the row you are looking at; the checkbox is about a set you are
       building. The one that acts on this row alone comes first. With
       `expanderPosition='end'` it goes after the last column instead, pinned
       there; with `'none'` there is no column and the row's own click opens it. */
    if (renderExpandedRow && expanderPosition !== 'none') {
      const expanderColumn: IReqoreTableColumn = {
        /* An icon button, as the select box's is: at 20px with no padding the
           chevron was clipped by its own cell and read as a smudge rather than as
           a control. 40px is what the button needs to sit in its cell without
           being cut. */
        dataId: 'expander',
        width: 40,
        sortable: false,
        hideable: false,
        filterable: false,
        resizable: false,
        pin: 'left',
        pinnable: false,
        align: 'center',

        header: { label: '' },

        cell: {
          padded: 'none',
          actions: (row: IReqoreTableRowData) => {
            /* A disabled row is not interactive, and expanding is an
               interaction. Offering the control anyway says the row is dead
               except for this one thing, which is not what `_disabled` means —
               the rest of the table already refuses clicks on it. */
            if (row._disabled) return [];

            // A row with nothing to show gets no control — an expander that
            // opens an empty panel is worse than no expander.
            if (!renderExpandedRow(row, NO_ROW_DRAWN)) return [];

            const expandId = getExpandId(row);
            const isOpen = activeExpanded.some((id) => id.toString() === `${expandId}`);

            return [
              {
                tooltip: isOpen ? collapseRowTooltip : expandRowTooltip,
                flat: true,
                transparent: true,
                icon: isOpen ? 'ArrowUpSLine' : 'ArrowDownSLine',
                'aria-expanded': isOpen,
                onClick: () => handleExpandClick(expandId),
              },
            ];
          },
        },
      };

      if (expanderPosition === 'end') {
        fullColumns.push({ ...expanderColumn, pin: 'right' });
      } else {
        fullColumns.unshift(expanderColumn);
      }
    }

    return foldActionsColumns(
      floorColumnsAtTheirButtons(
        prepareColumns(fullColumns, columnModifiers, zoomSize, { headerEffect, sortIndicator, theme }, columnFilters),
        rowActionCounts,
        zoomSize
      ),
      actionsMenuColumnIds,
      zoomSize,
      touch,
      foldedTextWidths
    );
  }, [
    _internalColumns,
    rowActionCounts,
    columnModifiers,
    columnFilters,
    zoomSize,
    actionsMenuColumnIds,
    touch,
    foldedTextWidths,
    selectable,
    selectedIcon,
    box,
    expanderPosition,
    selectToggleTooltip,
    selectToggleAllTooltip,
    activeSelected,
    handleToggleSelectClick,
    renderExpandedRow,
    activeExpanded,
    handleExpandClick,
    getExpandId,
    expandRowTooltip,
    collapseRowTooltip,
    headerEffect,
    sortIndicator,
    theme,
  ]);

  useUpdateEffect(() => {
    if (onSortChange) {
      onSortChange(_sort);
    }
  }, [_sort]);

  useUpdateEffect(() => {
    setColumns(columns);
  }, [columns]);

  useUpdateEffect(() => {
    setData(data);
  }, [data]);

  const handleScrollChange = useCallback(
    (isScrolled: boolean) => {
      setIsScrolled(isScrolled);
      onScrollChange?.(isScrolled);
    },
    [onScrollChange]
  );

  const handleColumnsUpdate = useCallback(
    <T extends keyof IReqoreTableColumn>(id: string, key: T, value: IReqoreTableColumn[T]) => {
      setColumnModifiers((current) => {
        return {
          ...current,
          [id]: {
            ...current[id],
            [key]: value,
          },
        };
      });
    },
    []
  );

  const changeColumnFilter = useCallback((id: string, value: string | number) => {
    const next = { ...(columnFilters ?? filters) };
    if (value === '' || value == null) delete next[id];
    else next[id] = value;
    if (columnFilters === undefined) handleColumnsUpdate(id, 'filter', value ?? '');
    onColumnFiltersChange?.(next);
  }, [columnFilters, filters, handleColumnsUpdate, onColumnFiltersChange]);

  const clearSearches = () => {
    setQuery('');
    setPreQuery('');
    if (Object.keys(filters).length === 0) return;
    if (columnFilters === undefined) {
      setColumnModifiers((previous) => {
        const next = { ...previous };
        for (const id of Object.keys(filters)) next[id] = { ...next[id], filter: '' };
        return next;
      });
    }
    onColumnFiltersChange?.({});
  };
  /** The way an emptied table's message clears its searches. */
  const searchesClear = { label: clearFiltersLabel, onClick: clearSearches };

  /* A narrow table's search is a button until it is used (see `searchFoldsBelowWidth`). Open, the field
     takes the toolbar's whole line; empty, Escape or leaving it closes it and gives the button the focus
     back, and a search that holds text stays open, so what filters the rows is always in sight. */
  const searchToggleId = useId();
  // Marks the field, so the table can give it the focus back (see `focusSearchField`).
  const searchFieldId = useId();
  const [searchOpen, setSearchOpen] = useState(false);
  const focusSearchToggle = useRef(false);
  const focusSearchField = useRef(false);
  const searchFolds =
    !!filterable && sizes.width > 0 && sizes.width <= searchFoldsBelowWidth;
  const searchShown = !searchFolds || searchOpen || preQuery !== '';
  const searchOpenFolded = searchFolds && searchShown;

  /* Emptied while it is typed in, a folded search stays open. A field shown only for its text -
     the table narrowed with a search in it - went away with the last character, and took the
     focus with it to the page. Open, it closes as any open search does: Escape, or leaving it
     empty. */
  const handlePreQueryChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setPreQuery(event.target.value);

      if (searchFolds && !event.target.value && event.target === document.activeElement) {
        setSearchOpen(true);
      }
    },
    [searchFolds, setPreQuery]
  );
  /* The clear button empties a folded search and leaves it open, with the focus in the field:
     the button goes away with the text, and the focus that was on it with it. */
  const handleSearchClear = useCallback(() => {
    setQuery('');
    setPreQuery('');

    if (searchFolds) {
      focusSearchField.current = true;
      setSearchOpen(true);
    }
  }, [searchFolds, setQuery, setPreQuery]);
  const handleSearchKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && !event.currentTarget.value) {
      event.stopPropagation();
      focusSearchToggle.current = true;
      setSearchOpen(false);
    }
  }, []);
  const handleSearchBlur = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
    if (!event.currentTarget.value) {
      setSearchOpen(false);
    }
  }, []);
  useEffect(() => {
    if (!searchShown && focusSearchToggle.current) {
      focusSearchToggle.current = false;
      document.getElementById(searchToggleId)?.focus();
    }

    if (searchShown && focusSearchField.current) {
      focusSearchField.current = false;
      document.querySelector<HTMLElement>(`[data-reqore-table-search="${searchFieldId}"]`)?.focus();
    }
  }, [searchShown, searchToggleId, searchFieldId, preQuery]);

  const columnsList = useMemo(
    () =>
      getTableColumnsPickerItems(
        finalColumns,
        (dataId, show) => handleColumnsUpdate(dataId, 'show', show),
        columnsToggleLabel
      ),
    [finalColumns, columnsToggleLabel, handleColumnsUpdate]
  );

  const handleScrollToTop = useCallback(() => {
    mainTableRef.current?.scrollTo({
      top: 0,
      behavior: smoothScrollBehavior(),
    });

    setIsScrolled(false);
  }, []);

  /* The column picker and the export handed to a page that keeps them in its own toolbar
     (`controls`). Handed over whenever they change; the controls draw the page again only when
     what they show does. */
  const connectControls = controls?.connect;
  const shownColumnsCount =
    getColumnsCount(getOnlyShownColumns(finalColumns, sizes.width)) - (selectable ? 1 : 0);
  const hasColumnChanges = !!count(columnModifiers) || (!!onColumnFiltersChange && !!count(columnFilters));
  const columnsHidden = hasHiddenColumns(finalColumns);
  const resetColumns = useCallback(() => {
    setColumnModifiers({});
    if (onColumnFiltersChange) {
      const defaults: Record<string, string | number> = {};
      if (columnFilters === undefined) {
        for (const column of leaves) {
          if (column.filter != null && column.filter !== '') defaults[column.dataId] = column.filter;
        }
      }
      onColumnFiltersChange(defaults);
    }
  }, [columnFilters, leaves, onColumnFiltersChange]);
  const openExport = useCallback((type: 'current' | 'full') => setShowExportModal(type), []);

  useEffect(() => {
    connectControls?.({
      columns: columnsList,
      shownColumns: shownColumnsCount,
      hasHiddenColumns: columnsHidden,
      hasColumnChanges,
      resetColumns,
      openExport,
    });
  }, [
    connectControls,
    columnsList,
    shownColumnsCount,
    columnsHidden,
    hasColumnChanges,
    resetColumns,
    openExport,
  ]);

  // Handed back on unmount, so the page's menu does not offer a table that is gone.
  useEffect(() => () => connectControls?.(undefined), [connectControls]);

  const tableActions = useMemo<IReqorePanelAction[]>(() => {
    const finalActions: IReqorePanelAction[] = [...actions];

    if (!count(data)) {
      return finalActions;
    }

    if (count(columnsList) && showColumnsOptions && !controls) {
      let columnsCount = getColumnsCount(getOnlyShownColumns(finalColumns, sizes.width));

      if (selectable) {
        columnsCount -= 1;
      }

      finalActions.push({
        icon: 'LayoutColumnLine',
        // An icon alone named nothing for a screen reader: it says what it opens.
        tooltip: columnsToggleLabel,
        'aria-label': columnsToggleLabel,
        className: 'reqore-table-columns-options',
        badge: columnsCount,
        active: hasHiddenColumns(finalColumns) ? true : undefined,
        multiSelect: true,
        actions: columnsList,
      });
    }

    if (filterable) {
      const resolvedFilterPlaceholder =
        typeof filterPlaceholder === 'function'
          ? filterPlaceholder(count(transformedData))
          : filterPlaceholder ?? `Search in ${count(transformedData)} items...`;

      if (searchShown) {
        const searchProps = filterProps?.(transformedData);

        finalActions.push({
          as: ReqoreInput,
          props: {
            key: 'search',
            fixed: false,
            placeholder: resolvedFilterPlaceholder,
            onClearClick: handleSearchClear,
            onChange: handlePreQueryChange,
            value: preQuery,
            icon: 'Search2Line',
            disabled: !query && !count(transformedData),
            minimal: false,
            // folded and opened: across the toolbar, the typing in it, closed again when left empty
            ...(searchOpenFolded ? { fluid: true, autoFocus: searchOpen } : {}),
            ...searchProps,
            /* After the caller's `filterProps`, calling theirs too: spread over these, a
               caller's own `onKeyDown` or `onBlur` took away Escape and the close on leaving
               it empty. */
            ...(searchOpenFolded ?
              {
                className: `reqore-table-search-open ${searchProps?.className || ''}`.trim(),
                onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
                  handleSearchKeyDown(event);
                  searchProps?.onKeyDown?.(event);
                },
                onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
                  handleSearchBlur(event);
                  searchProps?.onBlur?.(event);
                },
              }
            : {}),
            'data-reqore-table-search': searchFieldId,
          },
        });
      } else {
        finalActions.push({
          id: searchToggleId,
          icon: 'Search2Line',
          className: 'reqore-table-search-toggle',
          tooltip: searchToggleLabel,
          'aria-label': searchToggleLabel,
          disabled: !query && !count(transformedData),
          onClick: () => setSearchOpen(true),
        });
      }
    }

    /* Back to the top is not a toolbar action: it floats over the table once it is scrolled
       (`StyledTableScrollTop`). In the toolbar it made a row of its own appear, and the rows jump,
       the moment a table was scrolled, on a table with nothing else in its toolbar. */

    // With `controls` the export and the column reset are the page's: they do not open a "⋯" here.
    const ownExport = exportable && !controls;
    const ownColumnChanges = !controls && hasColumnChanges;

    if (ownColumnChanges || zoomable || filterable || ownExport || showHelp) {
      let moreActions: IReqorePanelSubAction[] = [];

      if (ownExport) {
        moreActions = [
          ...moreActions,
          ...getExportActions((type) => setShowExportModal(type)),
          { divider: true, line: true },
        ];
      }

      if (zoomable) {
        moreActions = [
          ...moreActions,
          ...getZoomActions('reqore-table', zoom, setZoom, true),
          { divider: true, line: true },
        ];
      }

      const moreActionsWrapper: IReqorePanelAction = {
        icon: 'MoreLine',
        tooltip: moreActionsLabel,
        'aria-label': moreActionsLabel,
        className: 'reqore-table-more',
        actions: [],
      };

      if (ownColumnChanges || zoomable || filterable || ownExport) {
        moreActionsWrapper.actions = [
          ...moreActions,
          {
            label: resetAllLabel,
            icon: 'RestartLine',
            className: 'reqore-table-reset',
            onClick: () => {
              resetColumns();
              setZoom(sizeToZoom[size]);
              setPreQuery('');
              setQuery('');
            },
          },
        ];
      }

      if (showHelp) {
        moreActionsWrapper.actions.push({
          label: helpLabel,
          icon: 'QuestionLine',
          className: 'reqore-table-help',
          onClick: () => {
            addModal({
              label: helpModalLabel,
              icon: 'QuestionLine',
              minimal: true,
              panelSize: 'small',
              children: helpContent ?? (
                <ReqoreMessage intent='info' opaque={false} size='small'>
                  <ReqoreControlGroup vertical>
                    <ReqoreP size='small'>
                      - CMD / Control click on the column header to sort / reverse sort by that
                      column
                    </ReqoreP>
                    <ReqoreP size='small'>
                      - Click on the column header for more actions, such as filtering, sorting,
                      pinning and hiding
                    </ReqoreP>
                    <ReqoreP size='small'>
                      - Columns with right dashed border on headers can be resized
                    </ReqoreP>
                  </ReqoreControlGroup>
                </ReqoreMessage>
              ),
            });
          },
        });
      }

      finalActions.push(moreActionsWrapper);
    }

    return finalActions;
  }, [
    actions,
    addModal,
    hasColumnChanges,
    resetColumns,
    columnsList,
    columnsToggleLabel,
    controls,
    data,
    exportable,
    filterProps,
    filterable,
    filterPlaceholder,
    handlePreQueryChange,
    handleScrollToTop,
    isScrolled,
    preQuery,
    query,
    selectable,
    showHelp,
    size,
    setPreQuery,
    setQuery,
    transformedData,
    zoom,
    zoomable,
    scrollToTopTooltip,
    resetAllLabel,
    moreActionsLabel,
    helpLabel,
    helpModalLabel,
    helpContent,
    searchShown,
    searchOpen,
    searchOpenFolded,
    searchToggleId,
    searchToggleLabel,
    handleSearchKeyDown,
    handleSearchBlur,
    handleSearchClear,
    searchFieldId,
  ]);

  const badge = useMemo(() => {
    const badgeList: TReqoreBadge[] = rest.label ? [count(transformedData)] : [];

    if (rest.badge) {
      if (isArray(rest.badge)) {
        badgeList.push(...rest.badge);
      } else {
        badgeList.push(rest.badge);
      }
    }

    return badgeList;
  }, [rest.badge, rest.label, transformedData]);

  // The rows' own flatness: no divider under each row. Follows `flat` unless `rowDividers` says.
  const rowsFlat = rowDividers === undefined ? rest.flat : !rowDividers;

  /* Under a coarse pointer, a row with its actions folded into a menu button is at least a finger
     tall, so the button is a finger's size both ways. The row's border is the 1px the body adds to a
     table that is not flat. */
  const bodyRowHeight = useMemo(() => {
    if (!touch || !actionsMenuColumnIds.length) {
      return rowHeight;
    }
    const border = rowsFlat ? 0 : 1;

    return Math.max(rowHeight ?? TABLE_SIZE_TO_PX[zoomSize] + border, TOUCH_TARGET_PX + border);
  }, [touch, actionsMenuColumnIds, rowHeight, zoomSize, rowsFlat]);

  const renderTable = (items: IReqoreTableRowData[]) => {
    if (count(finalColumns) === 0 || count(data) === 0) {
      return null;
    }

    return (
      <StyledTableWrapper
        ref={wrapperRef}
        className={`reqore-table-wrapper${
          actionsRevealOn === 'hover' ? ' reqore-table-actions-reveal-hover' : ''
        }${dragToScroll ? ' reqore-table-wrapper-draggable' : ''}`}
        rounded={rest.rounded !== false && rest.flat !== false}
        size={rest.flat === false ? wrapperSize : zoomSize}
        style={selectionStyleVars}
      >
        <ReqoreTableHeader
          size={zoomSize}
          columns={finalColumns}
          ref={mainHeaderRef}
          bodyRef={mainTableRef}
          onSortChange={handleSortChange}
          heightAsGroup={hasGroupedColumns(finalColumns)}
          sortData={_sort}
          onColumnsUpdate={handleColumnsUpdate}
          onFilterChange={changeColumnFilter}
          component={headerCellComponent}
          tableWidth={sizes.width}
          minimal={rest.minimal}
          headerEffect={headerEffect}
          pinnedSurface={pinnedSurface}
          dividers={headerDividers}
          sortIndicator={sortIndicator}
          sortAscendingLabel={sortAscendingLabel}
          sortDescendingLabel={sortDescendingLabel}
          pinLeftLabel={pinLeftLabel}
          pinRightLabel={pinRightLabel}
          hideColumnLabel={hideColumnLabel}
          resetSizeLabel={resetSizeLabel}
          otherActionsLabel={otherActionsLabel}
          columnFilterPlaceholder={columnFilterPlaceholder}
        />
        {count(items) === 0 ? null : (
          <ReqoreTableBody
            ref={setBodyRef}
            headerRef={mainHeaderRef}
            data={items}
            columns={finalColumns}
            height={fill ? Math.max(0, sizes.height - headerHeight) : height}
            selectable={selectable}
            onSelectClick={handleSelectClick}
            onRowClick={onRowClick}
            onScrollChange={handleScrollChange}
            selected={activeSelected}
            selectedRowIntent={selectedRowIntent}
            size={zoomSize}
            striped={striped}
            pinnedSurface={pinnedSurface}
            flat={rowsFlat}
            wrap={wrap}
            maxCellHeight={maxCellHeight}
            expandHeightButtonProps={expandHeightButtonProps}
            rowHeight={bodyRowHeight}
            overscanRowCount={overscanRowCount}
            rowActionsMenuLabel={rowActionsMenuLabel}
            virtualized={shouldVirtualize}
            rowComponent={rowComponent}
            cellComponent={bodyCellComponent}
            getRowProps={getRowProps}
            renderExpandedRow={renderExpandedRow}
            expanded={activeExpanded}
            onExpandClick={handleExpandClick}
            estimatedExpandedRowHeight={estimatedExpandedRowHeight}
            tableWidth={sizes.width}
          />
        )}
        {foldedActionsProbe}
      </StyledTableWrapper>
    );
  };

  const pagingOptions = useMemo(
    () => (paging ? getPagingObjectFromType(paging) : undefined),
    [paging]
  );

  /* One options object per change of the caller's paging, not one per render:
     the pagination container is memoised on it, and a fresh object made it
     re-run the paging hook on every render of the table. */
  const paginationType = useMemo(
    () =>
      pagingOptions
        ? {
            ...pagingOptions,
            onPageChange: () => {
              if (!pagingOptions.infinite) {
                handleScrollToTop();
              }
            },
          }
        : undefined,
    [pagingOptions, handleScrollToTop]
  );

  return (
    <>
      <ReqorePanel
        transparent
        flat
        padded={false}
        contentStyle={{ display: 'flex', flexFlow: 'column', overflow: 'hidden' }}
        responsiveActions={false}
        /* A table keeps its title whole on one line its own way: a narrow toolbar folds its search into a
           button, and the open search takes the toolbar's line. Moved under the title, the toolbar would
           hold an open search field wider than its line, which pushed "50 rows" past the card's edge. So
           its bar stays one line unless the page asks (`wrapActionsBelowTitle`, the panels' default). */
        wrapActionsBelowTitle={false}
        {...rest}
        // the open search takes the toolbar's line; the title is back when it closes
        {...(searchOpenFolded ? { label: undefined, icon: undefined } : {})}
        size={wrapperSize}
        actions={tableActions}
        fill={fill}
        className={`${className || ''} reqore-table`}
        style={{ width, ...(rest.style || {}) }}
        badge={badge}
      >
        <ReqoreThemeProvider theme={theme} customTheme={rest.customTheme}>
          <ReqorePaginationContainer<IReqoreTableRowData>
            items={transformedData}
            type={paginationType}
          >
            {(_pagedData) => (
              <>
                {paginationType ? (
                  <ReportPageRows rows={_pagedData} onChange={setPageSelectIds} />
                ) : null}
                {showExportModal && (
                  <ReqoreTableExportModal
                    data={
                      showExportModal === 'current' ? _pagedData : transformedData
                    }
                    onClose={() => setShowExportModal(undefined)}
                    exportMapper={exportMapper}
                  />
                )}
                {showPageSelection && (
                  <StyledTableSelectionBar
                    className='reqore-table-selection-bar'
                    $size={rest.flat === false ? wrapperSize : zoomSize}
                    $touch={touch}
                  >
                    <ReqoreP
                      size={size}
                      className='reqore-table-selection-summary'
                      effect={selectionSummaryEffect}
                      aria-live='polite'
                    >
                      {allFilteredSelected
                        ? selectionAllLabel(selectableData.length)
                        : selectionPageLabel(visibleSelectableData.length)}
                    </ReqoreP>
                    {selectAllAcrossPages ? (
                      // one look for both: selecting them all is offered, clearing is the way back
                      <ReqoreButton
                        size={size}
                        minimal
                        flat
                        fixed
                        className={`reqore-table-selection-action ${
                          allFilteredSelected
                            ? 'reqore-table-selection-clear'
                            : 'reqore-table-selection-select-all'
                        }`}
                        onClick={handleAcrossPagesClick}
                      >
                        {allFilteredSelected
                          ? clearSelectionLabel
                          : selectAllLabel(selectableData.length)}
                      </ReqoreButton>
                    ) : null}
                  </StyledTableSelectionBar>
                )}
                {/* The page the container already memoised — NOT
                    `applyPaging(transformedData)`, which slices a fresh array
                    on every render and so re-rendered every mounted row on
                    every render of the table, whatever the page was doing. */}
                {renderTable(_pagedData)}
                {count(_pagedData) === 0
                  ? rest.children || (
                      <ReqoreMessage
                        flat
                        size={size}
                        icon={narrowed ? 'Search2Line' : 'InboxLine'}
                        margin={count(data) ? 'top' : 'none'}
                        className={classNames(
                          'reqore-table-empty',
                          narrowed && 'reqore-table-empty-searched'
                        )}
                      >
                        {namesSearches && emptyMessageProp === undefined ? null : emptyText}
                        {namesSearches ? (
                          /* What emptied the table, in the sentence that says it, and the way to clear the searches
                             under it (`ReqoreSearchEmpty`, as a collection says it). A host's own `emptyMessage` is
                             said as it is, and the searches follow it. */
                          <ReqoreSearchEmpty
                            classPrefix='reqore-table'
                            size={size}
                            hostSaysItself={emptyMessageProp !== undefined}
                            searches={[
                              ...(query ? [{ key: 'query', says: `“${query}”` }] : []),
                              ...leaves
                                .filter((column) => filters[column.dataId] !== undefined)
                                .map((column) => ({
                                  key: column.dataId,
                                  says: (
                                    <>
                                      {column.header?.label ?? column.header?.children} “{filters[column.dataId]}”
                                    </>
                                  ),
                                })),
                            ]}
                            clear={
                              !normalizedFilters.length ||
                              columnFilters === undefined ||
                              onColumnFiltersChange
                                ? searchesClear
                                : undefined
                            }
                          />
                        ) : null}
                      </ReqoreMessage>
                    )
                  : null}
              </>
            )}
          </ReqorePaginationContainer>
          {isScrolled ? (
            <StyledTableScrollTop className='reqore-table-scroll-top'>
              <ReqoreButton
                icon='ArrowUpSFill'
                tooltip={scrollToTopTooltip}
                aria-label={scrollToTopTooltip}
                className='reqore-table-columns-scroll-top'
                fixed
                onClick={handleScrollToTop}
              />
            </StyledTableScrollTop>
          ) : null}
        </ReqoreThemeProvider>
      </ReqorePanel>
    </>
  );
};

export default ReqoreTable;
