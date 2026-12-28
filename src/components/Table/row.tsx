/* @flow */
import { get, isFunction, isString } from 'lodash';
import React, { ReactElement, memo, useCallback, useMemo } from 'react';
import { css } from 'styled-components';
import {
  IReqoreTableColumn,
  IReqoreTableData,
  IReqoreTableExpandedRowContext,
  IReqoreTableProps,
  IReqoreTableRowClick,
  IReqoreTableRowData,
  TReqoreTableCellAction,
  TReqoreTableRowEffect,
} from '.';
import { ReqoreButton, ReqoreControlGroup, ReqoreIcon } from '../..';
import { SIZE_TO_PX, TSizes } from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import { getFocusRingColor } from '../../helpers/colors';
import { isPressKey } from '../../helpers/press';
import styled, { omitStyleProps } from '../../helpers/styled';
import { IReqoreTooltip } from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { TReqoreHexColor } from '../Effect';
import { ReqoreH4 } from '../Header';
import { ReqoreP } from '../Paragraph';
import ReqoreTag from '../Tag';
import { TimeAgo } from '../TimeAgo';
import { IReqoreButtonProps } from '../Button';
import { useEffect, useRef } from 'react';
import { IReqoreCustomTableBodyCell, ReqoreTableBodyCell } from './cell';
import {
  calculatePinOffsets,
  columnGroupBoxCss,
  getColumnRenderedWidth,
  getRowExpandId,
  getRowLayout,
  IReqoreTableColumnGroupBox,
  IReqoreTableRowLayoutItem,
  getTotalColumnsWidth,
  IColumnPinInfo,
  isActionsMenuWidth,
} from './helpers';
import ReqoreRowActionsMenu, {
  getCompactRowAction,
  getRowActionLabel,
  hasRowActionLabel,
} from '../RowActionsMenu';

/**
 * Per-row escape hatch handed to the RowComponent as extra HTML attributes.
 * Consumers use this to stamp a row-level `className`, `style`, or
 * `data-*` attribute keyed on the row's data — e.g. to mark a
 * soft-deleted row so a downstream stylesheet can strike-through all of
 * its cells without reaching for `:has()` on `.reqore-table-*` classes.
 *
 * The returned object is spread onto the row div AFTER Reqore's own
 * `style` / `className` / `interactive` etc., so callers can add data
 * attributes freely but should merge (not replace) the built-in
 * className / style when they want to preserve Reqore's baseline
 * (e.g. `className: \`${reqoreClass} example-tombstone\``).
 */
export type IReqoreTableRowPropsMapper = (
  row: IReqoreTableRowData,
  index: number
) =>
  | (Partial<React.HTMLAttributes<HTMLDivElement>> & {
      /**
       * `false` makes this row take no click: no cell `onClick`, no `onRowClick`,
       * no expand-by-row, no select-by-row, and no pointer or hover on its cells.
       * The row still reads as a row — unlike `_disabled` it is not dimmed — and
       * the controls inside its cells (a select box, an action button) keep
       * their own handlers. For the row in a table of openable rows that has
       * nothing to open: a fixed entry, a total, the one the reader may only
       * look at. Decided per row by the mapper, so a table with one such row
       * in a thousand says so once, here, and marks nothing on its data.
       */
      interactive?: boolean;
    })
  | undefined;

export interface IReqoreTableRowOptions {
  columns: IReqoreTableColumn[];
  data: IReqoreTableData;
  selectable?: boolean;
  onSelectClick: (selectId: string | number) => void;
  selected: (string | number)[];
  onRowClick?: IReqoreTableRowClick;
  striped?: boolean;
  /** See `IReqoreTableProps.pinnedSurface`. */
  pinnedSurface?: TReqoreHexColor;
  selectedRowIntent?: TReqoreIntent;
  size?: TSizes;
  flat?: boolean;
  wrap?: boolean;
  /** See `IReqoreTableProps.rowHeight`; resolved by the body and passed down. */
  rowHeight?: number;
  maxCellHeight?: number;
  expandHeightButtonProps?: Partial<IReqoreButtonProps>;
  cellComponent?: IReqoreCustomTableBodyCell;
  rowComponent?: IReqoreCustomTableRow;
  setHoveredRow?: (index: number) => void;
  tableWidth: number;
  getRowProps?: IReqoreTableRowPropsMapper;
  /** See `IReqoreTableProps.renderExpandedRow`. */
  renderExpandedRow?: IReqoreTableProps['renderExpandedRow'];
  /** Expansion ids currently open. */
  expanded?: (string | number)[];
  /** Reports an open panel's measured height so a virtualised list can size it. */
  onExpandedHeight?: (index: number, height: number) => void;
  /** Toggles a row open or closed. */
  onExpandClick?: (expandId: string | number) => void;
  /**
   * The body's visible width, measured — what an open panel is laid out for.
   * Absent until measured, and in a table with no panels.
   */
  visibleWidth?: number;
  /** See `IReqoreTableProps.rowActionsMenuLabel`. */
  rowActionsMenuLabel?: string;
}
export interface IReqoreCustomTableRowProps extends IReqoreTableRowOptions {
  style?: React.CSSProperties;
  children?: ReactElement;
}
export interface IReqoreCustomTableRow extends React.FC<IReqoreCustomTableRowProps> {}
export interface IReqoreTableRowProps extends React.HTMLAttributes<HTMLDivElement> {
  data: IReqoreTableRowOptions;
  index: number;
  isHovered?: boolean;
  style?: React.CSSProperties;
}

export interface IReqoreTableRowStyle {
  theme: IReqoreTheme;
  interactive?: boolean;
  intent?: TReqoreIntent;
  selected?: boolean;
  selectedIntent?: TReqoreIntent;
  flat?: boolean;
  disabled?: boolean;
  hovered?: boolean;
  size?: TSizes;
  wrap?: boolean;
  minWidth?: number;
  /** Effective row height in px; overrides the size-derived default. */
  rowHeight?: number;
}

/**
 * Wraps a row and its detail panel into ONE virtualised item.
 *
 * react-window positions items absolutely and gives each one a height, so an
 * expanded row cannot be a sibling of its panel — the two have to occupy the
 * same item box or the panel would be laid over the row beneath it.
 *
 * `overflow: clip`, not `hidden`. Both stop a panel taller than its
 * not-yet-measured item from drawing over the row beneath, but `hidden` also
 * makes the group a scroll container, and `position: sticky` sticks to the
 * NEAREST one. The open row's pinned cells, and the panel, then stuck to a
 * group that never scrolls, and moved with the columns like everything else.
 * `clip` is not a scroll container, so they stick to the body, which is what
 * scrolls.
 */
/** A number cell's figure: upright, and in tabular figures where the font has them (`content: 'number'`). */
const NUMBER_CELL_STYLE: React.CSSProperties = { fontStyle: 'normal', fontVariantNumeric: 'tabular-nums' };

const StyledTableRowGroup = styled.div`
  display: flex;
  flex-flow: column;
  overflow: clip;
`;

/**
 * The open panel. Owns no styling of its own beyond containing the content.
 *
 * `flex: 0 0 auto` is load-bearing. The group is a fixed-height flex column —
 * react-window decides that height from the panel's own measurement — so a
 * panel left to flex SHRINKS to whatever room the current item size leaves it,
 * and then reports that shrunken height as its own. The measurement feeds the
 * box that constrains the measurement: content ends up clipped at the bottom by
 * however far the header's real height differs from the assumed row height, and
 * every observation shaves a little more off. Refusing to shrink makes the
 * panel's height its CONTENT's height, always, which is the only number worth
 * reporting.
 *
 * `position: sticky; left: 0`, and as wide as the body shows (`visibleWidth`),
 * because a panel is not a cell. Its content is free-form and lays itself out
 * for the box it is given, so the box is what the reader can SEE, held at the
 * body's left edge while the columns scroll under it — the way a full-width row
 * in a data grid behaves. As wide as the columns and scrolling with them, it
 * laid its content out for a width nobody could see, most of it past the right
 * edge.
 */
const StyledExpandedRow = styled.div`
  flex: 0 0 auto;
  min-width: 0;
  overflow: hidden;
  position: sticky;
  left: 0;
`;

/**
 * One body row.
 *
 * `overflow: clip` is the backstop for the invariant the cells enforce
 * individually: nothing a row contains is ever painted outside it, and so no
 * row can ever be drawn over its neighbour. It matters because a row that does
 * not wrap is given a height BEFORE its content is laid out — a virtualised
 * list positions each row absolutely and has to know how tall it is — so there
 * is no arrangement in which content taller than that height belongs to this
 * row. `cell.tsx` bounds the content so this is never reached by anything the
 * table renders itself; it is here for what the table does not control, a
 * consumer's `cellComponent` or a content function that positions something of
 * its own.
 *
 * `clip`, not `hidden`: both stop the paint, but `hidden` also makes the row a
 * scroll container, and `position: sticky` sticks to the NEAREST one — pinned
 * cells would stick to their own row and travel with the columns instead of
 * holding at the body's edge. `clip` is not a scroll container. (The same
 * reasoning, for the same reason, is on `StyledTableRowGroup` above.)
 *
 * A wrapping row is `min-height`, so it grows to its content and there is
 * nothing to clip.
 */
export const StyledTableRow = styled.div.withConfig({
  // `wrap` drives the row's flex-wrap rule; it is not a DOM attribute.
  shouldForwardProp: omitStyleProps('wrap'),
})<IReqoreTableRowStyle>`
  ${({ size, wrap, minWidth, rowHeight }) => css`
    display: flex;
    overflow: clip;
    ${wrap
      ? css`
          min-height: ${rowHeight ?? SIZE_TO_PX[size]}px;
        `
      : css`
          height: ${rowHeight ?? SIZE_TO_PX[size]}px;
        `}
    ${minWidth
      ? css`
          min-width: ${minWidth}px;
        `
      : ''}
  `}

  /* A row that opens is a tab stop; the keyboard's ring is drawn inside its edge, where the scroll
     area clipping the rows cannot cut it off. It is a layer over the row, above its pinned cells:
     they stick over the row with a surface of their own, and an outline, drawn under them, framed
     the row in lines that stopped short of a pinned actions column. */
  position: relative;
  &:focus-visible {
    outline: none;
  }
  &:focus-visible::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid ${({ theme }) => getFocusRingColor(theme)};
    pointer-events: none;
    /* above a pinned cell (2) */
    z-index: 3;
  }
`;

/** A group's cells in a row, in the same box as the group's header. */
const StyledTableCellGroup = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('width', 'minWidth', 'maxWidth', 'grow'),
})<IReqoreTableColumnGroupBox>`
  display: flex;
  ${(box) => columnGroupBoxCss(box)}
`;

export interface IReqoreTableCellStyle {
  width?: number;
  theme?: IReqoreTheme;
  grow: 1 | 2 | 3 | 4;
  align?: 'center' | 'left' | 'right';
  intent?: TReqoreIntent;
  interactive?: boolean;
  interactiveCell?: boolean;
  size?: TSizes;
  flat?: boolean;
  disabled?: boolean;
  selected?: boolean;
  hovered?: boolean;
  selectedIntent?: TReqoreIntent;
  even?: boolean;
  striped?: boolean;
  pinnedSurface?: TReqoreHexColor;
  padded?: IReqoreTableColumn['cell']['padded'];
  wrap?: boolean;
  pin?: 'left' | 'right';
  pinOffset?: number;
  pinEdge?: boolean;
  maxHeight?: number;
  /** The table's last row, drawn without a line under it: the table's edge is the line there. */
  last?: boolean;
  /**
   * The cell draws the row's actions. On a disabled row their buttons are disabled, and draw the disabled
   * look themselves, so the cell does not dim them again.
   */
  $actions?: boolean;
  /** The row's `_effect`, drawn on the cell's words (see `IReqoreTableRowData._effect`). */
  $rowEffect?: TReqoreTableRowEffect;
}

interface IReqoreTableCellContentProps extends IReqoreTableRowData {
  /** The column's own `content` function, as data rather than as a component. */
  render: (data: IReqoreTableRowData) => any;
}

/**
 * Renders a column's `content` function without making the function the
 * element TYPE.
 *
 * Mounting the function itself reads naturally and is a trap: a consumer that
 * rebuilds its `columns` array — an ordinary `useMemo` with an unstable
 * dependency — hands React a new type for every cell, and a new type means
 * unmount and remount rather than re-render. The cell looks identical and the
 * node underneath is a different one, so a pointer already on it (or a test
 * that just found it) is left holding something detached from the document.
 *
 * The type is this component, always, so a rebuilt column now re-renders its
 * cells. The function arrives as a prop, and a content function that keeps
 * state of its own still gets to keep it, because it is still called inside a
 * component rather than during the row's own render.
 */
const ReqoreTableCellContent = memo(({ render, ...props }: IReqoreTableCellContentProps) =>
  render(props)
);

const ReqoreTableRow = memo(
  ({
    data: {
      data,
      columns,
      selectable,
      onSelectClick,
      selected,
      onRowClick,
      striped,
      pinnedSurface,
      size,
      selectedRowIntent,
      flat,
      wrap,
      rowHeight,
      maxCellHeight,
      expandHeightButtonProps,
      cellComponent,
      rowComponent,
      tableWidth,
      getRowProps,
      renderExpandedRow,
      expanded,
      onExpandedHeight,
      onExpandClick,
      visibleWidth,
      rowActionsMenuLabel,
    },

    style,
    index,
  }: IReqoreTableRowProps) => {
    const isSelected =
      data[index]._selectId != null &&
      selected.some((selectId) => selectId.toString() === data[index]._selectId.toString());
    // Consumer-supplied per-row attributes. Merge className / style so
    // Reqore's baseline "reqore-table-row" class + the react-window
    // absolute-position style survive; `interactive` is Reqore's own and is
    // read here, not spread; anything else the consumer returns is spread
    // as-is (data-*, aria-*, event handlers, etc.).
    const consumerRowProps = getRowProps?.(data[index], index);
    /* A row that takes no click. Its cells show no pointer and no hover, and the
       click handler below returns before it opens, expands or selects anything;
       buttons rendered INSIDE its cells (`cell.actions`) keep their own handlers. */
    const isStatic = consumerRowProps?.interactive === false;

    const CellComponent = cellComponent || ReqoreTableBodyCell;
    const RowComponent = rowComponent || StyledTableRow;

    const pinOffsets = useMemo(
      () => calculatePinOffsets(columns, tableWidth),
      [columns, tableWidth]
    );
    const totalColumnsWidth = useMemo(
      () => getTotalColumnsWidth(columns, tableWidth),
      [columns, tableWidth]
    );
    const rowWrap = useMemo(() => {
      if (wrap) {
        return true;
      }
      return columns.some(function check(column): boolean {
        if (column.header?.columns) {
          return column.header.columns.some(check);
        }
        return column.cell?.wrap === true;
      });
    }, [columns, wrap]);

    const renderContent = useCallback(
      (
        cell: IReqoreTableColumn['cell'],
        data: any,
        dataId: string,
        align?: 'center' | 'left' | 'right',
        /** The column is folded to the width of the menu button (see `isActionsMenuWidth`). */
        folded?: boolean,
        /** The row's actions, where the caller has already asked the cell for them. */
        actions?: TReqoreTableCellAction[]
      ): ReactElement<any, any> | null => {
        if (cell?.actions) {
          return (
            <ReqoreControlGroup
              size={size}
              stack
              fill
              fluid
              style={{ height: '100%' }}
              rounded={false}
              className='reqore-table-cell-actions'
            >
              {(actions ?? cell.actions(data)).map(
                ({ label, shortLabel, destructive: _destructive, ...action }, index) => {
                /* An action's label is drawn in its button, as a button's is. Only where the
                   column is folded (a narrow table, a row with one action) does an action with an
                   icon show the icon alone, in the menu button's square: its label is then its
                   tooltip, unless it has one. A button that draws no label is named by its label
                   or tooltip text, which a screen reader would not read from the icon. Folded, an
                   action with no icon says its short label where it has one, its label then its
                   tooltip and its name (`getCompactRowAction`), and the column is as
                   wide as those words (`getFoldedActionText`, `useFoldedActionWidths`). */
                const drawLabel = hasRowActionLabel(label) && !(folded && action.icon);
                const compact =
                  folded && !action.icon && shortLabel?.trim()
                    ? getCompactRowAction({ ...action, label, shortLabel })
                    : undefined;

                return (
                  <ReqoreButton
                    key={index}
                    rounded={false}
                    iconsAlign={align === 'center' ? 'center' : 'sides'}
                    textAlign={align}
                    flat
                    aria-label={
                      drawLabel ? undefined : getRowActionLabel({ label, tooltip: action.tooltip })
                    }
                    {...action}
                    /* A disabled row's actions are disabled, out of the tab order as the row is: dimmed
                       with it and out of the pointer's reach, they were still a Tab away, and Enter ran
                       them. */
                    disabled={action.disabled || data?._disabled}
                    {...(compact ? { 'aria-label': compact['aria-label'] } : {})}
                    label={compact ? compact.label : drawLabel ? label : undefined}
                    tooltip={
                      compact
                        ? compact.tooltip
                        : drawLabel
                          ? action.tooltip
                          : (action.tooltip ?? getRowActionLabel({ label }))
                    }
                    onClick={(e) => {
                      e.stopPropagation();

                      action.onClick?.(e);
                    }}
                  />
                );
              })}
            </ReqoreControlGroup>
          );
        }

        let content = cell?.content;

        if (isFunction(content)) {
          const contentProps = { ...data, _size: size, _dataId: dataId, isSelected };
          // What the function returns decides how it is rendered: an element is
          // mounted so that it keeps its own state, anything else is a value
          // this cell formats below.
          const rendered = content(contentProps);

          if (React.isValidElement(rendered)) {
            return <ReqoreTableCellContent render={content} {...contentProps} />;
          }

          // nothing to show, said as React says it: the cell is empty, not the row's own value
          if (rendered === null || rendered === false) {
            return null;
          }

          content = rendered as any;
        }

        const datum = get(data, dataId);

        if (isString(content)) {
          // Separate the content string by colon
          const [type, intentOrColorOrIconName] = content.split(':');
          // Check if the intent starts with hash for tags
          const intent: TReqoreIntent = intentOrColorOrIconName?.startsWith('#')
            ? undefined
            : (intentOrColorOrIconName as TReqoreIntent);
          const color: TReqoreHexColor =
            intentOrColorOrIconName?.startsWith('#') && type === 'tag'
              ? (intentOrColorOrIconName as TReqoreHexColor)
              : undefined;
          // Render content based on the type
          switch (type) {
            case 'time-ago':
              return (
                <ReqoreP className='reqore-table-text' intent={intent as TReqoreIntent} size={size}>
                  <TimeAgo time={datum} />
                </ReqoreP>
              );
            case 'tag':
              return (
                <ReqoreTag
                  label={datum}
                  size={size}
                  intent={intent as TReqoreIntent}
                  color={color}
                />
              );
            case 'title':
              return <ReqoreH4 intent={intent as TReqoreIntent}>{datum}</ReqoreH4>;
            case 'text':
              return (
                <ReqoreP className='reqore-table-text' intent={intent as TReqoreIntent} size={size}>
                  {datum}
                </ReqoreP>
              );
            case 'number':
              /* A figure is upright, its digits each as wide as the next (tabular figures, where the font has
                 them), so a column of numbers lines up where its column aligns it. It was drawn in italics. */
              return (
                <ReqoreP
                  className='reqore-table-text reqore-table-number'
                  intent={intent as TReqoreIntent}
                  size={size}
                  style={NUMBER_CELL_STYLE}
                >
                  {datum}
                </ReqoreP>
              );
            case 'boolean':
              return datum ? (
                <ReqoreIcon icon='CheckLine' size={size} intent='success' />
              ) : (
                <ReqoreIcon icon='CloseLine' size={size} intent='danger' />
              );
            case 'icon':
              return <ReqoreIcon size={size} icon={intentOrColorOrIconName as IReqoreIconName} />;
            default:
              return (
                <ReqoreP className='reqore-table-text' size={size}>
                  {content}
                </ReqoreP>
              );
          }
        }

        return <ReqoreP className='reqore-table-text'>{datum}</ReqoreP>;
      },
      []
    );

    const rowLayout = useMemo(() => getRowLayout(columns, tableWidth), [columns, tableWidth]);

    /* What this row can do about expansion.
       `renderExpandedRow` returning nothing means "this row has nothing more to
       show" — it gets no panel, no expander, and its click falls through to
       whatever the table would otherwise have done with it. */
    /* A disabled row does not expand — see the expander column in `index.tsx`.
       Enforced here as well as there so the two cannot drift: the column decides
       whether to draw the control, this decides whether the row responds and
       whether a panel renders at all, including one a controlled `expanded`
       still names. */
    /* The row the panel opened from, for what the panel draws: the first element of the box the
       two share, read when it is asked for. A ref on the row itself would reach a custom
       `rowComponent`, which need not take one. */
    const rowGroupRef = useRef<HTMLDivElement>(null);
    const expandedRowContext = useMemo<IReqoreTableExpandedRowContext>(
      () => ({
        rowRef: {
          get current() {
            const row = rowGroupRef.current?.firstElementChild;

            return row instanceof HTMLElement ? row : null;
          },
        },
      }),
      []
    );
    const expandedContent = data[index]?._disabled
      ? undefined
      : renderExpandedRow?.(data[index], expandedRowContext);
    const canExpand = !!expandedContent;
    const expandId = getRowExpandId(data[index], index);
    const isExpanded = canExpand && !!expanded?.some((id) => id.toString() === expandId);

    /* Measure the open panel and report it upward. A virtualised list has to be
       told how tall each item is, and a panel's height is not knowable in
       advance: it depends on content that can itself change while open. The
       observer is what turns "I do not know" into "it is 312px now". */
    const panelRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      const element = panelRef.current;
      if (!element || !isExpanded || !onExpandedHeight) return undefined;

      /* A non-positive measurement is not an answer — it is the panel not laid
         out yet (or a test DOM that does not lay out at all). Reporting it would
         replace the estimate with zero and collapse the row to its header. */
      const report = () => {
        const panelHeight = element.getBoundingClientRect().height;
        if (panelHeight > 0) onExpandedHeight(index, panelHeight);
      };
      report();

      if (typeof ResizeObserver === 'undefined') return undefined;
      const observer = new ResizeObserver(report);
      observer.observe(element);
      return () => observer.disconnect();
    }, [isExpanded, onExpandedHeight, index, expandedContent]);

    /* A narrow table folds a cell's actions into one menu button when there are two or more of
       them: side by side they took a third of a phone's width from the column that says which row
       this is. One action stays a button, as a menu holding only it costs a tap and saves nothing.
       The cell is asked for its actions once: they are a function of the row, and not always a
       cheap one. */
    const renderCellContent = (column: IReqoreTableColumn) => {
      const { cell, dataId, align } = column;
      const folded = isActionsMenuWidth(column, tableWidth);
      const actions = folded ? cell.actions(data[index]) : undefined;

      if (actions && actions.length > 1) {
        return (
          <ReqoreRowActionsMenu
            actions={actions}
            size={size}
            label={rowActionsMenuLabel}
            fill
            disabled={data[index]._disabled}
          />
        );
      }

      return renderContent(cell, data[index], dataId, align, folded, actions);
    };

    const renderCells = useCallback(
      () => {
        const renderCell = (column: IReqoreTableColumn) => {
          const { minWidth, maxWidth, grow, dataId, cell, align, intent } = column;
          const datum = get(data[index], dataId);

          // Build the tooltip
          const tooltip: IReqoreTooltip = cell?.tooltip
            ? typeof cell?.tooltip(datum) !== 'object'
              ? {
                  content: cell.tooltip(datum) as string,
                }
              : (cell.tooltip(datum) as IReqoreTooltip)
            : {};

          const pinInfo: IColumnPinInfo | undefined = pinOffsets[dataId];
          const cellWrap = cell?.wrap ?? wrap;
          const cellMaxHeight =
            cell?.maxHeight ?? data[index]._maxHeight ?? maxCellHeight;

          return (
            <CellComponent
              key={dataId}
              {...({
                width: getColumnRenderedWidth(column),
                minWidth,
                maxWidth,
                grow,
                align,
                size,
                striped,
                pinnedSurface,
                tooltip,
                padded: cell?.padded ?? (cell?.actions ? 'none' : undefined),
                disabled: data[index]._disabled,
                $actions: !!cell?.actions,
                $rowEffect: data[index]._effect,
                /* A selected row is marked as a whole, in the selection colour (the wrapper's
                   \`data-reqore-table-row-selected\` rules), not by tinting each cell in an intent:
                   a cell's words took the colour readable on \`selectedRowIntent\`, so a theme whose
                   \`muted\` is light drew dark words on a grey wash, and one whose \`muted\` is dark
                   drew nothing anyone could see. */
                selected: false,
                selectedIntent: undefined,
                flat,
                // a divider separates two rows; under the last one it doubled the edge of a
                // bordered table. An expanded row keeps it: it divides the row from its detail.
                last: index === data.length - 1 && !isExpanded,
                wrap: cellWrap,
                maxHeight: cellMaxHeight,
                expandHeightButtonProps,
                pin: pinInfo?.pin,
                pinOffset: pinInfo?.offset,
                pinEdge: pinInfo?.isEdge,
                even: index % 2 === 0 ? true : false,
                intent: cell?.intent || data[index]._intent || intent,
                interactive: (!!cell?.onClick || !!onRowClick || canExpand) && !isStatic,
                interactiveCell: !!cell?.onClick && !isStatic,
                onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                  if (isStatic) {
                    return;
                  }
                  if (cell?.onClick) {
                    e.stopPropagation();
                    cell.onClick(data[index]);
                  } else if (canExpand) {
                    /* The whole row is the expander. A caret alone is a small
                       target for the commonest thing to want from a row that
                       has more to say, and the row already reads as one
                       object. A row with nothing to expand falls through to
                       whatever the table would otherwise do with the click. */
                    e.stopPropagation();
                    onExpandClick?.(expandId);
                  } else if (onRowClick) {
                    e.stopPropagation();
                    onRowClick(data[index]);
                  } else if (selectable && data[index]._selectId != null) {
                    // Otherwise select the row if selectable
                    onSelectClick(data[index]._selectId!);
                  }
                },
                className: 'reqore-table-cell',
                'data-reqore-table-column-id': dataId,
              } as IReqoreTableCellStyle)}
            >
              {renderCellContent(column)}
            </CellComponent>
          );
        };
        // A group's cells are drawn in the box its header is (see `columnGroupBoxCss`). A custom
        // `rowComponent` lays its cells out itself, so it gets them one after another: the group's
        // box held its cells to the columns' widths and broke an inline row's line around them.
        const renderItems = (items: IReqoreTableRowLayoutItem[]): React.ReactNode[] =>
          items.flatMap<React.ReactNode>((item, position) => {
            if (!item.items) {
              return [renderCell(item.column)];
            }

            if (rowComponent) {
              return renderItems(item.items);
            }

            return [
              <StyledTableCellGroup
                key={`group-${item.column.dataId ?? position}`}
                className='reqore-table-cell-group'
                data-reqore-table-column-group-id={item.column.dataId}
                {...item.box!}
              >
                {renderItems(item.items)}
              </StyledTableCellGroup>,
            ];
          });

        return renderItems(rowLayout);
      },
      [
        rowLayout,
        data,
        index,
        isSelected,
        onRowClick,
        selectable,
        pinOffsets,
        wrap,
        maxCellHeight,
        expandHeightButtonProps,
        size,
        striped,
        pinnedSurface,
        selectedRowIntent,
        flat,
        CellComponent,
        onSelectClick,
        renderContent,
        canExpand,
        expandId,
        onExpandClick,
        isStatic,
        tableWidth,
        rowActionsMenuLabel,
        isExpanded,
        rowComponent,
      ]
    );

    const mergedClassName = consumerRowProps?.className
      ? `reqore-table-row ${consumerRowProps.className}`
      : 'reqore-table-row';
    const mergedStyle = consumerRowProps?.style ? { ...style, ...consumerRowProps.style } : style;
    const {
      className: _c,
      style: _s,
      interactive: _i,
      ...consumerAttrs
    } = consumerRowProps ?? {};

    /* A row that opens or expands on a click opens on Enter or Space too, and is a tab stop: no list
       row could be opened from the keyboard, and only the scroll area took focus. Keys pressed in a
       cell's own controls (its buttons, a checkbox) stay theirs. A caller's own `tabIndex` or
       `onKeyDown` (`getRowProps`) wins. */
    const rowActivates = (!!onRowClick || canExpand) && !data[index]._disabled && !isStatic;
    const handleRowKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        // The cells take the row's click, so the row's keys call it, not a click of the row.
        if (event.target !== event.currentTarget || !isPressKey(event)) {
          return;
        }
        event.preventDefault();
        if (canExpand) {
          onExpandClick?.(expandId);
        } else {
          onRowClick?.(data[index]);
        }
      },
      [canExpand, onExpandClick, expandId, onRowClick, data, index]
    );

    const row = (
      <RowComponent
        tabIndex={rowActivates ? 0 : undefined}
        onKeyDown={rowActivates ? handleRowKeyDown : undefined}
        {...consumerAttrs}
        data-reqore-table-row-selected={isSelected ? '' : undefined}
        style={renderExpandedRow ? undefined : mergedStyle}
        className={mergedClassName}
        interactive={(!!onRowClick || canExpand) && !data[index]._disabled && !isStatic}
        size={size}
        wrap={rowWrap}
        /* The row's own box, not just the slot react-window reserves for it.
           Without this a caller-set `rowHeight` made the ITEM taller while the
           row stayed at its size-derived height, so a second line of content
           rendered outside the row's own border — the prop's whole purpose is
           multi-line cells, and it left them hanging past the divider. */
        rowHeight={rowHeight}
        minWidth={totalColumnsWidth}
      >
        {renderCells()}
      </RowComponent>
    );

    /* Not expandable at all — the row IS the item, exactly as before. Keeping
       this path byte-for-byte is what makes the feature free for every table
       that does not use it. */
    if (!renderExpandedRow) {
      return row;
    }

    /* react-window positions items absolutely and gives each one a height, so
       an expanded row cannot be a SIBLING of its panel — the two have to share
       one item box or the panel would be drawn over the row beneath it. */
    return (
      /* At least as wide as the columns. A virtualised item is as wide as the
         body, and clipping a wider row to it left the body nothing to scroll to:
         every column past the visible edge was unreachable. */
      <StyledTableRowGroup
        ref={rowGroupRef}
        style={{ ...mergedStyle, minWidth: totalColumnsWidth }}
        className='reqore-table-row-group'
      >
        {row}
        {isExpanded ? (
          <StyledExpandedRow
            ref={panelRef}
            className='reqore-table-row-expanded'
            style={visibleWidth ? { width: visibleWidth } : undefined}
          >
            {expandedContent}
          </StyledExpandedRow>
        ) : null}
      </StyledTableRowGroup>
    );
  }
);

export default ReqoreTableRow;
