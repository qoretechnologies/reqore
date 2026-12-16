import { Fragment, createElement, type ReactNode } from 'react';
import { getQueryMatchScore, rankByQuery } from '../../helpers/search';
import { size } from 'lodash';
import { firstBy } from 'thenby';
import {
  IReqoreTableColumn,
  IReqoreTableData,
  IReqoreTableRowData,
  IReqoreTableSort,
  TReqoreTableCellAction,
} from '.';
import { getFontFamily } from '../../constants/fonts';
import {
  CONTROL_VERTICAL_PADDING_FROM_SIZE,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  SIZES,
  SIZE_TO_MODIFIER,
  SIZE_TO_PX,
  TEXT_FROM_SIZE,
  TOUCH_TARGET_PX,
  TSizes,
  WEIGHT_TO_NUMBER,
} from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import { getTextSize } from '../../helpers/typeScale';
import { getOneLessSize, isStringSize } from '../../helpers/utils';
import { IReqoreEffect } from '../Effect';
import { NARROW_CONTAINER_BREAKPOINT_PX } from '../../hooks/useNarrowContainer';
import { IReqoreIconName } from '../../types/icons';
import { TReqoreTooltipProp } from '../../types/global';
import { IReqorePanelSubAction } from '../Panel';
import { hasRowActionLabel } from '../RowActionsMenu/hasRowActionLabel';
import { sidewaysFadeMask } from '../../helpers/sidewaysFade';

/** A padded cell's space on each side of what it holds (`cell.padded` 'both' or 'horizontal'). */
export const TABLE_CELL_HORIZONTAL_PADDING_PX = 10;

export const flipSortDirection = (direction: 'asc' | 'desc'): 'asc' | 'desc' =>
  direction === 'asc' ? 'desc' : 'asc';

/**
 * Set by the body on itself and on the header while unpinned columns are hidden
 * under a pinned edge: `left`, `right` or `left right`, absent when every column
 * is in view. The pinned edge's shadow reads it, so a pinned column that has
 * nothing scrolling under it looks exactly like an unpinned one.
 */
export const TABLE_OVERFLOW_ATTRIBUTE = 'data-reqore-table-overflow';

/**
 * Set by the body on itself and on the header while unpinned columns are hidden
 * past an edge that no column is pinned to: `left`, `right` or `left right`,
 * absent otherwise. That edge fades out (`tableEdgeFade`), so a table that
 * scrolls sideways says so where no scrollbar does (a phone draws none). An
 * edge with a pinned column already says it with the pinned column's shadow,
 * and fading it would fade the pinned column itself.
 */
export const TABLE_FADE_ATTRIBUTE = 'data-reqore-table-fade';

/** How far a table's faded edge fades out, in px. */
export const TABLE_EDGE_FADE_PX = 32;

/** Which edges of a sideways-scrolling box have more past them, as `TABLE_FADE_ATTRIBUTE` holds them. */
export const tableFadeSides = (
  element: { scrollLeft: number; clientWidth: number; scrollWidth: number },
  pinned: { left: boolean; right: boolean }
): string =>
  [
    !pinned.left && element.scrollLeft > 1 ? 'left' : undefined,
    !pinned.right && element.scrollLeft + element.clientWidth < element.scrollWidth - 1
      ? 'right'
      : undefined,
  ]
    .filter(Boolean)
    .join(' ');

/**
 * The faded edges of a table's scroll container (its body and its header), read
 * from `TABLE_FADE_ATTRIBUTE`: a mask, so whatever the table sits on shows
 * through, and the content reads as going on past the edge.
 */
export const tableEdgeFade = `
  &[${TABLE_FADE_ATTRIBUTE}='left'] { ${sidewaysFadeMask(true, false, TABLE_EDGE_FADE_PX)} }
  &[${TABLE_FADE_ATTRIBUTE}='right'] { ${sidewaysFadeMask(false, true, TABLE_EDGE_FADE_PX)} }
  &[${TABLE_FADE_ATTRIBUTE}='left right'] { ${sidewaysFadeMask(true, true, TABLE_EDGE_FADE_PX)} }
`;

/** Carried by every pinned body and header cell: which edge it is pinned to. */
export const TABLE_PIN_ATTRIBUTE = 'data-reqore-table-pin';

/**
 * The selector under which a pinned edge draws its shadow: the scroll container
 * says a column is hidden under THIS edge, and the cell is pinned to it. Keyed on
 * the cell's own attribute rather than on `&` alone, because styled-components
 * resolves a nested `&` to the component's shared class — one rule for every
 * pinned cell, left or right.
 */
export const pinnedEdgeShadowSelector = (pin: 'left' | 'right'): string =>
  `[${TABLE_OVERFLOW_ATTRIBUTE}~='${pin}'] &[${TABLE_PIN_ATTRIBUTE}='${pin}']::after`;

export { getQueryMatchScore };

export const fixSort = (sort: IReqoreTableSort) => {
  return { ...sort, direction: sort?.direction || 'desc' };
};

export const sortTableData = (data: any[], sort: IReqoreTableSort) => {
  const { by, thenBy, direction } = sort;

  if (!by) {
    return data;
  }

  if (thenBy) {
    return [...data].sort(
      // @ts-expect-error Needed because of the thenby library
      firstBy(by, { ignoreCase: true, direction }).thenBy(thenBy, { ignoreCase: true, direction })
    );
  }

  // @ts-expect-error Needed because of the thenby library
  return [...data].sort(firstBy(by, { ignoreCase: true, direction }));
};

/**
 * Orders rows that already passed the global filter by how well they match it —
 * `rankByQuery` over the columns the table shows, in column order, so a match in the
 * first (identity) column outranks any match further right; a row matched only
 * through data no column shows ranks last.
 */
export const rankTableDataByQuery = <T extends Record<string, unknown>>(
  rows: T[],
  query: string,
  columns: IReqoreTableColumn[]
): T[] =>
  rankByQuery(
    rows,
    query,
    flattenColumns(columns)
      .filter((column) => column.show !== false)
      .map((column) => (row: T) => row[column.dataId])
  );

export const updateColumnData = (
  columns: IReqoreTableColumn[],
  columnId: string,
  key: keyof IReqoreTableColumn,
  value: any
): IReqoreTableColumn[] => {
  const newColumns: IReqoreTableColumn[] = columns.map((column): IReqoreTableColumn => {
    if (column.dataId === columnId) {
      return { ...column, [key]: value };
    }

    if (column.header?.columns) {
      return {
        ...column,
        header: {
          ...column.header,
          columns: updateColumnData(column.header.columns, columnId, key, value),
        },
      };
    }

    return column;
  });

  return newColumns;
};

/**
 * The size ⇄ zoom scale, shared by `ReqoreTable`, `ReqoreTree` and `ReqoreCollection`.
 *
 * Those components carry the size they were asked for as a NUMBER, because the zoom
 * control steps it up and down; every render then converts that number back into a
 * `TSizes` to hand to the things that paint. Both maps are therefore generated from
 * `SIZES` — the one list of sizes there is — so the conversion is TOTAL in both
 * directions by construction.
 *
 * It was not always: the maps were written out by hand with five of the seven sizes
 * in them, so `micro` and `massive` converted to `undefined`, converted back to
 * `normal`, and rendered at exactly the normal row height and font — `micro` came out
 * LARGER than `small`. Deriving the maps, and reading the control's bounds off them
 * (`MIN_ZOOM` / `MAX_ZOOM` below), is what keeps the next size added to `TSizes` from
 * disappearing the same way.
 */

/**
 * A level on that scale: `MIN_ZOOM` to `MAX_ZOOM` in `ZOOM_STEP` increments, one per
 * `TSizes`. Anything else is snapped onto the scale by `clampZoom`, so a value from
 * outside is a rounding, never an `undefined` size.
 */
export type TReqoreZoom = number;

/** One click of zoom in or out. The scale's levels are `ZOOM_STEP` apart. */
export const ZOOM_STEP = 0.5;

/** The zoom level `normal` sits at — what "reset zoom" returns to. */
export const ZOOM_RESET = 1;

const NORMAL_INDEX = SIZES.indexOf('normal');

const zoomForSize = (size: TSizes): number =>
  ZOOM_RESET + (SIZES.indexOf(size) - NORMAL_INDEX) * ZOOM_STEP;

export const sizeToZoom: Record<TSizes, number> = SIZES.reduce(
  (map, size) => ({ ...map, [size]: zoomForSize(size) }),
  {} as Record<TSizes, number>
);

export const zoomToSize: Record<number, TSizes> = SIZES.reduce(
  (map, size) => ({ ...map, [sizeToZoom[size]]: size }),
  {} as Record<number, TSizes>
);

/** The ends of the scale, read off the map rather than written out again. */
export const MIN_ZOOM: number = Math.min(...Object.values(sizeToZoom));
export const MAX_ZOOM: number = Math.max(...Object.values(sizeToZoom));

/**
 * Snaps a zoom to the nearest level the scale actually has, and holds it inside the
 * scale's ends — so a stored zoom from an older, shorter scale, or an arithmetic
 * result that drifted, still names a size instead of falling off the map.
 */
export const clampZoom = (zoom: number): number =>
  Number.isFinite(zoom)
    ? Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom / ZOOM_STEP) * ZOOM_STEP))
    : ZOOM_RESET;

/** The size a zoom level renders at. Total: every number in, a real size out. */
export const getZoomSize = (zoom: number): TSizes => zoomToSize[clampZoom(zoom)];

/**
 * What the zoom control CALLS each level.
 *
 * Keyed by size, and exhaustively — adding a size to `TSizes` fails to compile here
 * rather than rendering as a missing label. The five middle values are the ones the
 * control has always shown; the ends continue the scale it established (halving
 * below `tiny`, another 30 points above `huge`).
 */
export const SIZE_TO_ZOOM_LABEL: Record<TSizes, string> = {
  micro: '15%',
  tiny: '30%',
  small: '60%',
  normal: '100%',
  big: '130%',
  huge: '160%',
  massive: '190%',
};

export const zoomToLabel: Record<number, string> = SIZES.reduce(
  (map, size) => ({ ...map, [sizeToZoom[size]]: SIZE_TO_ZOOM_LABEL[size] }),
  {} as Record<number, string>
);

/** The label for a zoom level, for any number. */
export const getZoomLabel = (zoom: number): string => SIZE_TO_ZOOM_LABEL[getZoomSize(zoom)];

/** A column is 400px at `normal` and a hundred wider or narrower per zoom step. */
const ZOOM_WIDTH_AT_RESET = 400;
const ZOOM_WIDTH_PER_STEP = 100;

/** The column width a zoom level lays out at, for any number. */
export const getZoomWidth = (zoom: number): string =>
  `${ZOOM_WIDTH_AT_RESET + ((clampZoom(zoom) - ZOOM_RESET) / ZOOM_STEP) * ZOOM_WIDTH_PER_STEP}px`;

export const zoomToWidth: Record<number, string> = SIZES.reduce(
  (map, size) => ({ ...map, [sizeToZoom[size]]: getZoomWidth(sizeToZoom[size]) }),
  {} as Record<number, string>
);

export const getExportActions = (
  onClick: (type: 'current' | 'full') => void,
  withLabels: boolean = true,
  {
    current = 'Export current view',
    full = 'Export full data',
  }: { current?: string; full?: string } = {}
): IReqorePanelSubAction[] => [
  {
    label: withLabels ? current : undefined,
    icon: 'Download2Line',
    className: 'reqore-table-export-current',
    onClick: () => onClick('current'),
  },
  {
    label: withLabels ? full : undefined,
    icon: 'DownloadLine',
    className: 'reqore-table-export-full',
    onClick: () => onClick('full'),
  },
];

/**
 * The zoom in / reset / out controls.
 *
 * Every bound here comes from the scale itself: a direction is disabled at the end of
 * the scale it would step past, and a step is clamped back onto the scale. Nothing
 * restates where the ends are, so a size added to `TSizes` extends these controls
 * along with everything else.
 */
export const getZoomActions = (
  type: string,
  zoom: number,
  setter: (zoom: number) => void,
  withLabels?: boolean
): IReqorePanelSubAction[] => {
  const currentZoom = clampZoom(zoom);

  return [
    {
      icon: 'ZoomInLine',
      label: withLabels ? 'Zoom in' : undefined,
      tooltip: 'Zoom in',
      disabled: currentZoom >= MAX_ZOOM,
      className: `${type}-zoom-in`,
      onClick: () => {
        setter(clampZoom(currentZoom + ZOOM_STEP));
      },
    },
    {
      icon: 'RestartLine',
      label: `${getZoomLabel(currentZoom)}${withLabels ? ' (reset)' : ''}`,
      tooltip: 'Reset zoom',
      disabled: currentZoom === ZOOM_RESET,
      className: `${type}-zoom-reset`,
      onClick: () => {
        setter(ZOOM_RESET);
      },
    },
    {
      icon: 'ZoomOutLine',
      tooltip: 'Zoom out',
      label: withLabels ? 'Zoom out' : undefined,
      disabled: currentZoom <= MIN_ZOOM,
      className: `${type}-zoom-out`,
      onClick: () => {
        setter(clampZoom(currentZoom - ZOOM_STEP));
      },
    },
  ];
};

export const getColumnsCount = (columns: IReqoreTableColumn[]): number => {
  let count = 0;

  columns.forEach((column) => {
    if (column.header?.columns) {
      count += getColumnsCount(column.header.columns);
    } else {
      count += 1;
    }
  });

  return count;
};

export const hasGroupedColumns = (columns: IReqoreTableColumn[]): boolean => {
  return columns.some((column) => {
    return !!column.header?.columns;
  });
};

export const hasHiddenColumns = (columns: IReqoreTableColumn[]): boolean => {
  return columns.some((column) => {
    if (column.header?.columns) {
      return column.header.columns.some((subColumn) => subColumn.show === false);
    }

    return column.show === false;
  });
};

export const flattenColumns = (columns: IReqoreTableColumn[]): IReqoreTableColumn[] => {
  return columns.reduce((flat: IReqoreTableColumn[], column) => {
    if (column.header?.columns) {
      return [...flat, ...flattenColumns(column.header.columns)];
    }
    return [...flat, column];
  }, []);
};

/**
 * Whether a column's cell shows its actions as one menu at this table width: the column has actions,
 * and the table - measured on itself, not the window - is at or below the column's
 * `cell.actionsMenuBelowWidth` (Reqore's phone width by default). Whether a CELL folds also takes two
 * or more actions: a single one stays a button, as a menu holding one action costs a tap and saves
 * nothing.
 */
export const isActionsMenuWidth = (column: IReqoreTableColumn, tableWidth?: number): boolean =>
  !!column.cell?.actions &&
  !!tableWidth &&
  tableWidth > 0 &&
  tableWidth <= (column.cell.actionsMenuBelowWidth ?? NARROW_CONTAINER_BREAKPOINT_PX);

/**
 * The ids of the columns whose actions fold at this table width. A list, not ids joined into one
 * string: a column's id is any string, a space in it too, and ids split back out of a joined string
 * named columns the table does not have.
 *
 * Only a column the table draws folds: a hidden (`show: false`) or disabled (`enabled: false`) one has
 * no cells, so nothing of it folds. Folding one anyway had the table ask it for its actions on every
 * row to measure them, and a consumer whose disabled column could not answer (its actions depended on
 * a callback it was not given) threw and took the whole table down at phone width.
 */
export const getActionsMenuColumnIds = (
  columns: IReqoreTableColumn[],
  tableWidth?: number
): string[] =>
  flattenColumns(columns)
    .filter(
      (column) =>
        column.show !== false && column.enabled !== false && isActionsMenuWidth(column, tableWidth)
    )
    .map((column) => column.dataId);

/**
 * What a folded actions cell says, where it says something: a cell with two or more actions is the menu
 * button, and one action with an icon is its icon alone - both the square. One action with no icon says its
 * `shortLabel`, or its label where it has none, as the row draws it (`renderContent` in `row.tsx`).
 */
export const getFoldedActionText = (
  actions: TReqoreTableCellAction[] | undefined
): ReactNode | undefined => {
  const [action, ...others] = actions ?? [];

  if (!action || others.length || action.icon) {
    return undefined;
  }

  return action.shortLabel?.trim() || (hasRowActionLabel(action.label) ? action.label : undefined);
};

/**
 * What a folded column's cells say in words, over the rows given, for each folded column with any: the
 * distinct words, and whether a cell says something that is not words (an element, which only the column's
 * own width is known to hold).
 */
export interface IFoldedActionTexts {
  texts: string[];
  /** The first action that says words: its button's style is what the words are measured in. */
  action?: TReqoreTableCellAction;
  /** A cell says an element: the column keeps its width. */
  unmeasurable: boolean;
}

export const getFoldedActionTexts = (
  columns: IReqoreTableColumn[],
  foldedIds: readonly string[],
  rows: IReqoreTableRowData[]
): Record<string, IFoldedActionTexts> => {
  const result: Record<string, IFoldedActionTexts> = {};

  if (!foldedIds.length) {
    return result;
  }

  const folded = new Set(foldedIds);

  for (const column of flattenColumns(columns)) {
    if (!folded.has(column.dataId) || !column.cell?.actions) {
      continue;
    }

    const texts = new Set<string>();
    let action: TReqoreTableCellAction | undefined;
    let unmeasurable = false;

    for (const row of rows) {
      const actions = column.cell.actions(row);
      const text = getFoldedActionText(actions);

      if (text === undefined) {
        continue;
      }
      if (typeof text === 'string' || typeof text === 'number') {
        texts.add(String(text));
        action = action ?? actions[0];
      } else {
        unmeasurable = true;
      }
    }

    if (texts.size || unmeasurable) {
      result[column.dataId] = { texts: Array.from(texts), action, unmeasurable };
    }
  }

  return result;
};

/**
 * The columns with the folded ones narrowed to what their cells draw: the menu button, or an action's
 * icon alone, is as wide as a button of the table's size is tall (it is square), and a finger's width
 * where the pointer is one. A column whose cells say words is as wide as the widest of them takes in its
 * button (`textWidths`, measured by the table: `Infinity` where a cell says an element), so none is cut
 * short. No wider than the column was, and no longer resizable - the width is the button's, not the
 * reader's.
 */
export const foldActionsColumns = (
  columns: IReqoreTableColumn[],
  foldedIds: readonly string[],
  size: TSizes,
  touch: boolean,
  textWidths: Readonly<Record<string, number>> = {}
): IReqoreTableColumn[] => {
  if (!foldedIds.length) {
    return columns;
  }

  const folded = new Set(foldedIds);
  const square = Math.max(SIZE_TO_PX[size], touch ? TOUCH_TARGET_PX : 0);
  const fold = (column: IReqoreTableColumn): IReqoreTableColumn => {
    if (column.header?.columns) {
      return { ...column, header: { ...column.header, columns: column.header.columns.map(fold) } };
    }

    if (!folded.has(column.dataId)) {
      return column;
    }

    const textWidth = textWidths[column.dataId];
    const padded = column.cell?.padded === 'both' || column.cell?.padded === 'horizontal';
    const needed = Math.max(
      square,
      textWidth === undefined ? 0 : textWidth + (padded ? 2 * TABLE_CELL_HORIZONTAL_PADDING_PX : 0)
    );
    const unfolded = column.resizedWidth || column.width;

    // what a cell says is not known to fit anything narrower than the column's own width
    if (needed === Infinity && !unfolded) {
      return column;
    }

    return {
      ...column,
      width: Math.min(unfolded || needed, needed),
      resizedWidth: undefined,
      minWidth: undefined,
      maxWidth: undefined,
      grow: undefined,
      resizable: false,
    };
  };

  return columns.map(fold);
};

export interface IColumnPartition {
  leftPinned: IReqoreTableColumn[];
  unpinned: IReqoreTableColumn[];
  rightPinned: IReqoreTableColumn[];
}

/**
 * Splits columns into left-pinned leaves, unpinned columns (preserving group structure but with
 * pinned sub-columns hoisted out), and right-pinned leaves. This is what drives the physical
 * render order of both the header and the body so that pinned columns sit at the edges of the
 * row — `position: sticky` then keeps them there during scroll.
 */
export const partitionPinnedColumns = (columns: IReqoreTableColumn[]): IColumnPartition => {
  const leftPinned: IReqoreTableColumn[] = [];
  const unpinned: IReqoreTableColumn[] = [];
  const rightPinned: IReqoreTableColumn[] = [];

  columns.forEach((column) => {
    if (column.header?.columns) {
      const sub = partitionPinnedColumns(column.header.columns);
      leftPinned.push(...sub.leftPinned);
      rightPinned.push(...sub.rightPinned);
      if (size(sub.unpinned) > 0) {
        unpinned.push({
          ...column,
          header: { ...column.header, columns: sub.unpinned },
        });
      }
      return;
    }
    if (column.pin === 'left') {
      leftPinned.push(column);
    } else if (column.pin === 'right') {
      rightPinned.push(column);
    } else {
      unpinned.push(column);
    }
  });

  return { leftPinned, unpinned, rightPinned };
};

/** A group's grow: its columns' own, summed. */
export const getColumnsGrow = (columns: IReqoreTableColumn[]): number | undefined => {
  const grow = columns.reduce((total, column) => total + (column.grow ?? 0), 0);

  return grow || undefined;
};

/** The box a group of columns is drawn in: its columns' widths, floors and caps summed, and their grow. */
export interface IReqoreTableColumnGroupBox {
  width: number;
  minWidth: number;
  maxWidth?: number;
  grow?: number;
}

export const getColumnGroupBox = (columns: IReqoreTableColumn[]): IReqoreTableColumnGroupBox => ({
  width: getColumnsRenderedWidth(columns),
  minWidth: getColumnsMinWidth(columns),
  maxWidth: getColumnsMaxWidth(columns),
  grow: getColumnsGrow(columns),
});

/**
 * The CSS of a group's box, the same in the header and in every body row.
 *
 * The row shares out its spare width between its boxes, and a group shares its part between its own
 * columns. A column that reaches its cap (a `maxWidth`) gives what it cannot take back to the others in
 * the SAME box. While the header drew a group as one box and the rows drew its columns loose, a capped
 * column's spare width stayed in the group in the header and went to every column in the row in the body,
 * so the group's other columns were wider in the header than under it, and every column after them was
 * out of line with its cells. Drawn in the same box on both sides, they share it out the same way.
 */
export const columnGroupBoxCss = ({ width, minWidth, maxWidth, grow }: IReqoreTableColumnGroupBox) => `
  flex-shrink: 0;
  width: ${width}px;
  max-width: ${maxWidth ?? 9999}px;
  min-width: ${minWidth || width}px;
  ${grow ? `flex-grow: ${grow};` : ''}
`;

/**
 * A body row's columns in the order and the boxes the header draws them in: pinned columns at the edges
 * (`[...leftPinned, ...unpinned, ...rightPinned]`), and each group of the unpinned ones in its own box.
 */
export interface IReqoreTableRowLayoutItem {
  column: IReqoreTableColumn;
  /** A group's columns, drawn inside its box. */
  items?: IReqoreTableRowLayoutItem[];
  box?: IReqoreTableColumnGroupBox;
}

export const getRowLayout = (
  columns: IReqoreTableColumn[],
  tableWidth?: number
): IReqoreTableRowLayoutItem[] => {
  const shown = getOnlyShownColumns(columns, tableWidth);
  const { leftPinned, unpinned, rightPinned } = partitionPinnedColumns(shown);
  const nest = (list: IReqoreTableColumn[]): IReqoreTableRowLayoutItem[] =>
    list.map((column) =>
      column.header?.columns
        ? {
            column,
            items: nest(column.header.columns),
            box: getColumnGroupBox(column.header.columns),
          }
        : { column }
    );

  return [
    ...leftPinned.map((column) => ({ column })),
    ...nest(unpinned),
    ...rightPinned.map((column) => ({ column })),
  ];
};

export interface IColumnPinInfo {
  pin?: 'left' | 'right';
  offset: number;
  isEdge: boolean;
}

export const getColumnRenderedWidth = (column: IReqoreTableColumn): number => {
  const requestedWidth = column.resizedWidth || column.width || 0;
  const maxConstrainedWidth =
    column.maxWidth === undefined ? requestedWidth : Math.min(requestedWidth, column.maxWidth);

  return column.minWidth === undefined
    ? maxConstrainedWidth
    : Math.max(maxConstrainedWidth, column.minWidth);
};

export const getColumnsRenderedWidth = (columns: IReqoreTableColumn[]): number =>
  flattenColumns(columns)
    .filter((column) => column.show !== false && column.enabled !== false)
    .reduce((width, column) => width + getColumnRenderedWidth(column), 0);

export const getColumnsMinWidth = (columns: IReqoreTableColumn[]): number =>
  flattenColumns(columns)
    .filter((column) => column.show !== false && column.enabled !== false)
    .reduce((width, column) => width + (column.minWidth ?? getColumnRenderedWidth(column)), 0);

export const getColumnsMaxWidth = (columns: IReqoreTableColumn[]): number | undefined => {
  const leaves = flattenColumns(columns).filter(
    (column) => column.show !== false && column.enabled !== false
  );

  if (!leaves.length || leaves.some((column) => column.maxWidth === undefined)) {
    return undefined;
  }

  return leaves.reduce((width, column) => width + getColumnRenderedWidth(column), 0);
};

export const calculatePinOffsets = (
  columns: IReqoreTableColumn[],
  tableWidth?: number
): Record<string, IColumnPinInfo> => {
  // A pinned column hidden at this width takes no place on the edge.
  const leaves = flattenColumns(
    tableWidth === undefined ? columns : getOnlyShownColumns(columns, tableWidth)
  ).filter(
    (column) => column.show !== false && column.enabled !== false
  );
  const map: Record<string, IColumnPinInfo> = {};

  let leftAcc = 0;
  let lastLeftId: string | undefined;
  leaves.forEach((column) => {
    if (column.pin === 'left') {
      map[column.dataId] = { pin: 'left', offset: leftAcc, isEdge: false };
      leftAcc += getColumnRenderedWidth(column);
      lastLeftId = column.dataId;
    }
  });
  if (lastLeftId) {
    map[lastLeftId].isEdge = true;
  }

  let rightAcc = 0;
  let firstRightId: string | undefined;
  for (let i = leaves.length - 1; i >= 0; i--) {
    const column = leaves[i];
    if (column.pin === 'right') {
      map[column.dataId] = { pin: 'right', offset: rightAcc, isEdge: false };
      rightAcc += getColumnRenderedWidth(column);
      firstRightId = column.dataId;
    }
  }
  if (firstRightId) {
    map[firstRightId].isEdge = true;
  }

  return map;
};

/**
 * The width the columns take. Given the table's width, a column `hideBelowWidth` hides at
 * that width takes none: it is not drawn, so reserving its width made the row wider than
 * its cells and pushed a column beside it off a narrow table.
 */
export const getTotalColumnsWidth = (
  columns: IReqoreTableColumn[],
  tableWidth?: number
): number => {
  return getColumnsRenderedWidth(
    tableWidth === undefined ? columns : getOnlyShownColumns(columns, tableWidth)
  );
};

export const getOnlyShownColumns = (
  columns: IReqoreTableColumn[],
  tableWidth: number
): IReqoreTableColumn[] => {
  return columns.reduce((newColumns: IReqoreTableColumn[], column) => {
    if (
      column.show === false ||
      column.enabled === false ||
      (column.hideBelowWidth && column.hideBelowWidth > tableWidth)
    ) {
      return newColumns;
    }

    if (column.header?.columns) {
      const subColumns = getOnlyShownColumns(column.header.columns, tableWidth);

      if (size(subColumns)) {
        return [
          ...newColumns,
          {
            ...column,
            header: { ...column.header, columns: subColumns },
          },
        ];
      }

      return newColumns;
    }

    return [...newColumns, column];
  }, []);
};

/** How a table draws its headers, for measuring them (`getColumnHeaderWidth`). */
export interface IReqoreTableHeaderLook {
  /** The table's `headerEffect`: a header's words are drawn in the header's type with it. */
  headerEffect?: IReqoreEffect;
  /** The table's `sortIndicator`: with `'arrow'` a sorted header draws an arrow beside its words. */
  sortIndicator?: 'wash' | 'arrow';
  /** The theme, for its text sizes and its font. */
  theme?: IReqoreTheme;
}

/** One canvas for every table header measured; none where there is no canvas (a test's DOM), and words are guessed. */
let headerMeasureContext: CanvasRenderingContext2D | null | undefined;
const getHeaderMeasureContext = (): CanvasRenderingContext2D | null => {
  if (headerMeasureContext === undefined) {
    try {
      headerMeasureContext =
        typeof document === 'undefined' ||
        (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
          ? null
          : document.createElement('canvas').getContext('2d');
    } catch {
      headerMeasureContext = null;
    }
  }

  return headerMeasureContext;
};

/**
 * The width a column's header takes as it is drawn: its words in the header's type (uppercase, thick and spaced by
 * default, as `headerEffect` and the column's own `header.effect` say), its icon, the arrow it may show when sorted,
 * and its button's padding and edge. 0 for a header that is not words (an element), which cannot be measured here.
 */
export const getColumnHeaderWidth = (
  column: IReqoreTableColumn,
  tableSize: TSizes = 'normal',
  { headerEffect, sortIndicator, theme }: IReqoreTableHeaderLook = {}
): number => {
  const words = column.header?.label ?? column.header?.children;

  if (typeof words !== 'string' && typeof words !== 'number') {
    return 0;
  }

  const effect: IReqoreEffect = {
    uppercase: true,
    weight: 'thick',
    textSize: getOneLessSize(tableSize),
    spaced: 1,
    ...headerEffect,
    ...column.header?.effect,
  };
  const text = effect.uppercase ? String(words).toUpperCase() : String(words);
  const textSize = effect.textSize ?? tableSize;
  const fontSize = isStringSize(textSize)
    ? theme
      ? getTextSize(theme, textSize as TSizes)
      : TEXT_FROM_SIZE[textSize as TSizes]
    : parseFloat(String(textSize)) || TEXT_FROM_SIZE[tableSize];
  const weight =
    typeof effect.weight === 'number' ? effect.weight : WEIGHT_TO_NUMBER[effect.weight ?? 'normal'];
  const family = theme?.fontFamily
    ? getFontFamily(theme.fontFamily)
    : typeof document !== 'undefined' && document.body
      ? getComputedStyle(document.body).fontFamily
      : 'sans-serif';
  const context = getHeaderMeasureContext();
  let textWidth = text.length * fontSize * 0.62;

  if (context) {
    context.font = `${weight} ${fontSize}px ${family}`;
    textWidth = context.measureText(text).width;
  }

  const spacing = (effect.spaced ?? 0) * text.length;
  const iconWidth = ICON_FROM_SIZE[tableSize] + PADDING_FROM_SIZE[tableSize] / 2;
  const icon = column.header?.icon ? iconWidth : 0;
  const sortArrow = column.sortable && sortIndicator === 'arrow' ? iconWidth : 0;
  // the compact button's padding on both sides and its 1px edge, and a pixel each side for rounding
  const chrome = 2 * CONTROL_VERTICAL_PADDING_FROM_SIZE[tableSize] + 2 + 2;

  return Math.ceil(textWidth + spacing + icon + sortArrow + chrome);
};

/**
 * The words of a column's header when the width the column is drawn at cuts them short (they take more room as drawn,
 * `getColumnHeaderWidth`, than `getColumnRenderedWidth` gives them); undefined when they are whole or are not words.
 */
export const getCutHeaderWords = (
  column: IReqoreTableColumn,
  tableSize: TSizes = 'normal',
  headerLook: IReqoreTableHeaderLook = {}
): string | undefined => {
  const words = column.header?.label ?? column.header?.children;

  if (typeof words !== 'string' && typeof words !== 'number') {
    return undefined;
  }

  return getColumnHeaderWidth(column, tableSize, headerLook) > getColumnRenderedWidth(column)
    ? String(words)
    : undefined;
};

/**
 * The tooltip of a header cut short by its column's width: the header's whole words, then the tooltip the column gave
 * it, if any. A tooltip drawn by the host (an element) keeps its own drawing and gets the words above it.
 */
export const withWholeHeaderLabel = (
  header: IReqoreTableColumn['header']
): TReqoreTooltipProp | undefined => {
  const words = header?.label ?? header?.children;
  const own = header?.tooltip;

  if (typeof words !== 'string' && typeof words !== 'number') {
    return own;
  }

  const whole = String(words);

  if (own === undefined || own === null || own === '') {
    return whole;
  }

  if (typeof own === 'string' || typeof own === 'number') {
    return `${whole}: ${own}`;
  }

  if (own.content === undefined || typeof own.content === 'string') {
    return { ...own, content: own.content ? `${whole}: ${own.content}` : whole };
  }

  return { ...own, content: createElement(Fragment, null, `${whole}: `, own.content) };
};

/**
 * The columns as a table draws them, each one's width at the table's size.
 *
 * A column given a width (`width`, or a `resizedWidth` from the host or from a reader's drag) keeps it: its header
 * never stretches it. A header with more words than that width holds ends in an ellipsis; its header cell puts the
 * whole of them first in its tooltip and at the top of its menu (`getCutHeaderWords`, `withWholeHeaderLabel`).
 *
 * A column given no width takes a floor of its header as drawn (`getColumnHeaderWidth`) as its `minWidth`, so it
 * never shrinks its header away; a `maxWidth` the host set still caps it.
 */
export const prepareColumns = (
  columns: IReqoreTableColumn[],
  columnModifiers: { [key: string]: { [key: string]: any } },
  size: TSizes = 'normal',
  headerLook: IReqoreTableHeaderLook = {},
  columnFilters?: Record<string, string | number>
): IReqoreTableColumn[] => {
  // We need to set the width of each column
  return columns.map((column) => {
    if (column.header?.columns) {
      return {
        ...column,
        header: {
          ...column.header,
          columns: prepareColumns(column.header.columns, columnModifiers, size, headerLook, columnFilters),
        },
      };
    }

    const modifiers = columnModifiers?.[column.dataId] || {};
    const hasSetWidth = !!column.width || !!column.resizedWidth || !!modifiers.resizedWidth;
    // a set width is the width; the room for a header icon is added only to the 20px a column without one starts at
    const newWidth = column.width || calculateMinimumCellWidth(20, size, column.header?.icon);
    const headerWidth = getColumnHeaderWidth(column, size, headerLook);
    const floor =
      headerWidth && !hasSetWidth
        ? {
            minWidth: Math.max(
              column.minWidth ?? 0,
              column.maxWidth === undefined ? headerWidth : Math.min(headerWidth, column.maxWidth)
            ),
          }
        : {};

    return {
      ...column,
      width: newWidth * SIZE_TO_MODIFIER[size],
      grow: column.grow || (column.width ? undefined : 1),
      ...floor,
      ...modifiers,
      ...(columnFilters === undefined ? {} : { filter: columnFilters[column.dataId] }),
    };
  });
};

/**
 * The most buttons a row draws in each of the columns of row actions (`cell.actions`), by column id, over
 * `rows`: what such a column has to hold side by side. A hidden or disabled column is never asked for its
 * actions, as it draws none. Over the rows given (the table's rows, not the ones on screen), so the width
 * holds as they scroll and page.
 */
export const getRowActionCounts = (
  columns: IReqoreTableColumn[],
  rows: IReqoreTableRowData[]
): Readonly<Record<string, number>> => {
  const counts: Record<string, number> = {};

  for (const column of flattenColumns(columns)) {
    if (!column.cell?.actions || column.show === false || column.enabled === false) {
      continue;
    }

    let most = 0;

    for (const row of rows) {
      most = Math.max(most, size(column.cell.actions(row)));
    }

    counts[column.dataId] = most;
  }

  return counts;
};

/**
 * The columns, each at least as wide as the buttons it draws, which cannot be cut: its header is a button,
 * never narrower than a button of the table's size is tall (`SIZE_TO_PX`), and a column of row actions holds
 * the most buttons a row of it draws side by side (`actionCounts`, `getRowActionCounts`). A width set
 * narrower than that is the width a header's words are cut to (`getCutHeaderWords`), and its buttons ran
 * past the column, over the next one and out of the table: a 25px column of one ping button, four actions
 * in 117px. A folded column of actions (`foldActionsColumns`) holds one button, and is narrowed after this.
 */
export const floorColumnsAtTheirButtons = (
  columns: IReqoreTableColumn[],
  actionCounts: Readonly<Record<string, number>>,
  tableSize: TSizes = 'normal'
): IReqoreTableColumn[] =>
  columns.map((column) => {
    if (column.header?.columns) {
      return {
        ...column,
        header: {
          ...column.header,
          columns: floorColumnsAtTheirButtons(column.header.columns, actionCounts, tableSize),
        },
      };
    }

    const least = SIZE_TO_PX[tableSize] * Math.max(1, actionCounts[column.dataId] ?? 0);

    return getColumnRenderedWidth(column) >= least
      ? column
      : { ...column, minWidth: Math.max(column.minWidth ?? 0, least) };
  });

export const calculateMinimumCellWidth = (
  currentWidth: number = 20,
  size: TSizes,
  icon?: IReqoreIconName
): number => {
  let width = currentWidth;

  if (icon) {
    width += ICON_FROM_SIZE[size];
  }

  return width;
};

export const removeInternalData = (data: IReqoreTableData): any[] => {
  return data.map((item) => {
    const newItem = { ...item };

    delete newItem._selectId;
    delete newItem._disabled;
    delete newItem._intent;
    delete newItem._expandId;
    delete newItem._reqoreIndex;

    return newItem;
  });
};

/** Prefix for the positional expansion identity. See `getRowExpandId`. */
export const EXPAND_ID_POSITION_PREFIX = '@position:';

/**
 * A row's expansion identity: `_expandId`, else `_selectId`, else its position
 * in the data as supplied.
 *
 * The position is NAMESPACED, and that is the whole point of this function
 * existing. A position and an id are different kinds of thing, and while they
 * shared one comparison space a row with no `_selectId` sitting at index 3
 * answered to the same identity as the row whose `_selectId` was 3 — so opening
 * one opened both. Prefixing the fallback puts positions in a space no
 * caller-supplied id occupies.
 *
 * A row identified by position can still be named in `expanded` /
 * `defaultExpanded`, as `'@position:3'` — but give such a row an `_expandId`
 * instead: a position is only stable until the caller's data changes.
 */
export const getRowExpandId = (row: IReqoreTableRowData, fallbackIndex?: number): string => {
  if (row?._expandId !== undefined && row._expandId !== null) return `${row._expandId}`;
  if (row?._selectId !== undefined && row._selectId !== null) return `${row._selectId}`;

  return `${EXPAND_ID_POSITION_PREFIX}${row?._reqoreIndex ?? fallbackIndex ?? ''}`;
};

/**
 * The column picker's entries: one per column a person may hide (a group lists its
 * columns), selected while it is shown, under a divider titled `label`. The table's own
 * header uses it, and so can a page that draws its own toolbar: keep the hidden columns,
 * pass the table those columns with `show: false`, and put these entries in a
 * `multiSelect` action of the toolbar.
 */
export const getTableColumnsPickerItems = (
  columns: IReqoreTableColumn[],
  onToggle: (dataId: string, show: boolean) => void,
  label?: string
): IReqorePanelSubAction[] => {
  const items: IReqorePanelSubAction[] = [];

  const addColumn = (column: IReqoreTableColumn) => {
    // A column with no name (a row's actions) is not one a person can pick by name: it was a
    // blank row in the picker.
    if (column.header?.label === '') {
      return;
    }

    items.push({
      label: typeof column.header?.label === 'string' ? column.header.label : column.dataId,
      selected: column.show !== false,
      onClick: () => onToggle(column.dataId, column.show === false),
      intent: column.show !== false ? 'info' : undefined,
    });
  };

  columns.forEach((column) => {
    // A column that is not hideable, or not enabled, is not the person's to choose.
    if (column.hideable === false || column.enabled === false) {
      return;
    }
    if (column.header?.columns) {
      column.header.columns.forEach(addColumn);
    } else {
      addColumn(column);
    }
  });

  if (items.length && label !== undefined) {
    items.unshift({ divider: true, label });
  }

  return items;
};
