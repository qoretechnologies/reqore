import count from 'lodash/size';
import { rgba } from 'polished';
import { Resizable } from 're-resizable';
import { memo, useCallback, useMemo } from 'react';
import { css, useTheme } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled from '../../helpers/styled';
import { IReqoreTableColumn, IReqoreTableSort } from '.';
import { ReqoreControlGroup, ReqoreDropdown, ReqoreIcon } from '../..';
import { IReqoreTheme } from '../../constants/theme';
import { getOpaqueColor, getPanelBackgroundColor, getReadableColor } from '../../helpers/colors';
import { getOneLessSize } from '../../helpers/utils';
import ReqoreButton, { IReqoreButtonProps } from '../Button';
import { IReqoreDropdownProps } from '../Dropdown';
import { IReqoreDropdownItem } from '../Dropdown/list';
import { IReqoreEffect, TReqoreHexColor } from '../Effect';
import {
  TABLE_PIN_ATTRIBUTE,
  getColumnRenderedWidth,
  getCutHeaderWords,
  pinnedEdgeShadowSelector,
  withWholeHeaderLabel,
} from './helpers';
import { TColumnsUpdater } from './header';

export interface IReqoreTableHeaderCellProps
  extends Omit<IReqoreTableColumn, 'cell'>,
    Pick<IReqoreTableColumn['header'], 'content' | 'actions'>,
    Omit<IReqoreButtonProps, 'maxWidth' | 'content'> {
  onSortChange?: (sort: string) => void;
  sortData?: IReqoreTableSort;
  onColumnsUpdate?: TColumnsUpdater;
  onFilterChange?: (dataId: string, filter: string) => void;
  pinOffset?: number;
  pinEdge?: boolean;
  /** See `IReqoreTableProps.pinnedSurface`: what a pinned header cell paints. */
  pinnedSurface?: TReqoreHexColor;
  hasColumns?: boolean;
  /**
   * Set by the parent `ReqoreTable` when its own `minimal` prop is enabled, so
   * the resizer between columns can render as a hover-only, half-opacity line
   * rather than the standard always-visible dashed border. Not part of the
   * public column config — the table threads it through internally.
   */
  parentMinimal?: boolean;
  /** See `IReqoreTableProps.headerEffect`: merged over the base header typography. */
  parentHeaderEffect?: IReqoreEffect;
  /** See `IReqoreTableProps.headerDividers`: `false` shows the resize handle only on hover. */
  dividers?: boolean;
  /** See `IReqoreTableProps.sortIndicator`: `'arrow'` draws an arrow instead of the info wash. */
  sortIndicator?: 'wash' | 'arrow';
  /** See `IReqoreTableProps.sortAscendingLabel`. */
  sortAscendingLabel?: string;
  /** See `IReqoreTableProps.sortDescendingLabel`. */
  sortDescendingLabel?: string;
  /** See `IReqoreTableProps.pinLeftLabel`. */
  pinLeftLabel?: string;
  /** See `IReqoreTableProps.pinRightLabel`. */
  pinRightLabel?: string;
  /** See `IReqoreTableProps.hideColumnLabel`. */
  hideColumnLabel?: string;
  /** See `IReqoreTableProps.resetSizeLabel`. */
  resetSizeLabel?: string;
  /** See `IReqoreTableProps.otherActionsLabel`. */
  otherActionsLabel?: string;
  /** See `IReqoreTableProps.columnFilterPlaceholder`. */
  columnFilterPlaceholder?: string;
}

export interface IReqoreTableHeaderStyle {
  width?: number;
  grow?: number;
  theme: IReqoreTheme;
  align?: 'center' | 'left' | 'right';
  interactive?: boolean;
}

export const StyledTableHeaderResize = styled.div<{ $minimal?: boolean }>`
  height: 100%;
  /* Hover reveal is driven by the parent StyledHeaderResizable (its hover state
     toggles opacity to 0.5). The handle is only 1px wide, so an inline hover
     selector here would rarely fire. */
  transition: opacity 0.15s ease-out;
  opacity: ${({ $minimal }) => ($minimal ? 0 : 1)};

  &:before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translateX(-50%) translateY(-50%);
    width: 0.5px;
    height: 100%;
    border-left: 1px dashed
      ${({ theme, $minimal }) => rgba(getReadableColor(theme), $minimal ? 0.5 : 0.4)};
  }
`;

export const StyledSortIcon = styled(ReqoreIcon)`
  position: absolute;
`;

const StyledHeaderResizable = styled(Resizable)<{
  $pin?: 'left' | 'right';
  $pinEdge?: boolean;
  $minimal?: boolean;
}>`
  box-sizing: border-box;
  flex-shrink: 0;

  * {
    box-sizing: border-box;
  }

  ${({ $minimal }) =>
    $minimal &&
    css`
      @media ${reqoreMedia.hover} {
        &:hover .reqore-table-header-resize {
          opacity: 0.5;
        }
      }
    `}

  /* A pinned header cell paints the surface the table sits on, so the header
     cells scrolling under it do not show through. Under minimal the cell's own
     button is transparent, and a pinned column used to need header.transparent
     set to false (a filled button, i.e. a different-looking header) to stay opaque. */
  ${({ $pin, theme }) =>
    $pin &&
    css`
      background: ${getPanelBackgroundColor(theme)};
    `}

  ${({ $pin, $pinEdge }) =>
    $pin &&
    $pinEdge &&
    css`
      /* Bounded-height pseudo-shadow (matches body pinned cells). Override the inline
         overflow:hidden so the 12px projection isn't clipped on this cell. Drawn only
         while a column is hidden under this edge — see TABLE_OVERFLOW_ATTRIBUTE. */
      overflow: visible !important;

      &::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        width: 12px;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.12s ease;
        ${$pin === 'left' ? 'right: -12px;' : 'left: -12px;'}
        background: linear-gradient(
          to ${$pin === 'left' ? 'right' : 'left'},
          rgba(0, 0, 0, 0.35),
          rgba(0, 0, 0, 0)
        );
        z-index: 1;
      }
      ${pinnedEdgeShadowSelector($pin)} {
        opacity: 1;
      }
    `}
`;

/** A header cell's menu does not open on a click with ⌘ held, which sorts the column instead. */
const opensUnlessSorting = (_popoverData: unknown, event?: MouseEvent | KeyboardEvent): boolean =>
  !event?.metaKey;

/** The style of the ⋯ that opens a header cell's menu beside content of its own. */
const OPTIONS_BUTTON_STYLE: React.CSSProperties = {
  paddingLeft: 0,
  paddingRight: 0,
  minWidth: '10px',
  borderLeft: 'none',
};

export const ReqoreTableHeaderCell = memo(
  ({
    width,
    maxWidth,
    minWidth,
    resizedWidth,
    grow,
    align,
    pin,
    pinOffset,
    pinEdge,
    pinnedSurface,
    onSortChange,
    dataId,
    sortable,
    sortData,
    className,
    onClick,
    onColumnsUpdate,
    resizable = true,
    filterPlaceholder,
    filterable,
    hideable = true,
    pinnable = true,
    filter,
    content,
    size,
    onFilterChange,
    actions,
    parentMinimal,
    parentHeaderEffect,
    dividers = true,
    sortIndicator = 'wash',
    hasColumns,
    sortAscendingLabel = 'Sort ascending',
    sortDescendingLabel = 'Sort descending',
    pinLeftLabel = 'Pin left',
    pinRightLabel = 'Pin Right',
    hideColumnLabel = 'Hide column',
    resetSizeLabel = 'Reset size',
    otherActionsLabel = 'Other',
    columnFilterPlaceholder = 'Filter by this column...',
    ...rest
  }: IReqoreTableHeaderCellProps) => {
    const theme = useTheme() as IReqoreTheme | undefined;
    const ownLabel = rest.label;
    const ownChildren = rest.children;
    const ownIcon = rest.icon;
    const ownEffect = rest.effect;
    /* The header's words when the width the column is drawn at cuts them to an ellipsis (a column given a width
       keeps it, see `prepareColumns`): they come first in its tooltip, and they title its menu, which a tap opens,
       so a finger reaches them too. */
    const cutWords = useMemo(
      () =>
        width === undefined && resizedWidth === undefined && minWidth === undefined && maxWidth === undefined
          ? undefined
          : getCutHeaderWords(
              {
                dataId,
                sortable,
                width,
                minWidth,
                maxWidth,
                resizedWidth,
                header: { label: ownLabel, children: ownChildren, icon: ownIcon, effect: ownEffect },
              } as IReqoreTableColumn,
              size,
              { headerEffect: parentHeaderEffect, sortIndicator, theme }
            ),
      [
        width,
        resizedWidth,
        minWidth,
        maxWidth,
        dataId,
        sortable,
        ownLabel,
        ownChildren,
        ownIcon,
        ownEffect,
        size,
        parentHeaderEffect,
        sortIndicator,
        theme,
      ]
    );
    const ownTooltip = rest.tooltip;
    const tooltip = useMemo(
      () =>
        cutWords
          ? withWholeHeaderLabel({ label: ownLabel, children: ownChildren, tooltip: ownTooltip })
          : ownTooltip,
      [cutWords, ownLabel, ownChildren, ownTooltip]
    );
    const items = useMemo(() => {
      let _items: IReqoreDropdownItem[] = cutWords ? [{ divider: true, label: cutWords }] : [];

      if (resizable || hideable || pinnable || sortable) {
        if (sortable) {
          _items.push({
            label: sortData?.direction === 'desc' ? sortAscendingLabel : sortDescendingLabel,
            icon: sortData.direction === 'desc' ? 'ArrowDownFill' : 'ArrowUpFill',
            flat: sortData?.by === dataId ? false : undefined,
            transparent: sortData?.by === dataId ? false : undefined,
            minimal: true,
            intent: sortData?.by === dataId ? 'info' : undefined,
            onClick: () => {
              onSortChange?.(dataId);
            },
          });
        }
        if (pinnable) {
          if (sortable) {
            _items.push({ divider: true, size: 'small', line: true });
          }

          _items.push({
            label: pinLeftLabel,
            icon: 'SkipBackLine',
            flat: pin === 'left' ? false : undefined,
            transparent: pin === 'left' ? false : undefined,
            minimal: true,
            intent: pin === 'left' ? 'info' : undefined,
            onClick: () => {
              onColumnsUpdate?.(dataId, 'pin', pin !== 'left' ? 'left' : undefined);
            },
          });

          _items.push({
            label: pinRightLabel,
            icon: 'SkipForwardLine',
            minimal: true,
            flat: pin === 'right' ? false : undefined,
            transparent: pin === 'right' ? false : undefined,
            intent: pin === 'right' ? 'info' : undefined,
            onClick: () => {
              onColumnsUpdate?.(dataId, 'pin', pin !== 'right' ? 'right' : undefined);
            },
          });
        }

        if (hideable) {
          if (sortable || pinnable) {
            _items.push({ divider: true, size: 'small', line: true });
          }

          _items.push({
            label: hideColumnLabel,
            transparent: false,
            minimal: true,
            icon: 'EyeCloseLine',
            className: 'reqore-table-header-hide',
            onClick: () => {
              onColumnsUpdate?.(dataId, 'show', false);
            },
          });
        }

        if (resizable) {
          _items.push({
            transparent: false,
            minimal: true,
            label: resetSizeLabel,
            icon: 'HistoryLine',
            disabled: !resizedWidth || width === resizedWidth,
            onClick: () => {
              onColumnsUpdate?.(dataId, 'resizedWidth', width);
            },
          });
        }
      }

      if (actions) {
        _items = [..._items, { divider: true, label: otherActionsLabel }, ...actions];
      }

      return _items;
    }, [
      resizable,
      hideable,
      width,
      resizedWidth,
      onColumnsUpdate,
      dataId,
      sortData,
      actions,
      pinnable,
      sortable,
      pin,
      sortAscendingLabel,
      sortDescendingLabel,
      pinLeftLabel,
      pinRightLabel,
      hideColumnLabel,
      resetSizeLabel,
      otherActionsLabel,
      cutWords,
    ]);

    /* A pinned header cell is drawn over the header cells that scroll under it, so it paints an
       opaque fill, as a pinned body cell does - without one the cells passing under showed through
       ("ORDER DA" under "ACTIONS"). The SAME fill as the body's pinned cells: the surface the table
       sits on (`pinnedSurface`, else the panel's), drawn opaque even when the theme's main is
       translucent (a card's custom theme). It used to be `theme.main`, a step darker than the
       panel, so the header above a pinned actions column read as a black box beside the rest of
       the header. */
    const pinnedFill = useMemo(() => {
      const surface = pinnedSurface ?? (theme ? getPanelBackgroundColor(theme) : undefined);
      return pin && surface ? getOpaqueColor(surface) : undefined;
    }, [pin, pinnedSurface, theme]);
    const pinStyle: React.CSSProperties = pin
      ? {
          position: 'sticky',
          [pin === 'left' ? 'left' : 'right']: pinOffset || 0,
          zIndex: 2,
          backgroundColor: pinnedFill,
        }
      : {};
    const hasExplicitSizing =
      width !== undefined ||
      resizedWidth !== undefined ||
      minWidth !== undefined ||
      maxWidth !== undefined;
    const renderedWidth = hasExplicitSizing
      ? getColumnRenderedWidth({
          width,
          maxWidth,
          minWidth,
          resizedWidth,
        } as IReqoreTableColumn)
      : undefined;

    // Header text gets a consistent "label-y" typography by default. The
    // `opacity: 0.7` is only added under `minimal` so the unbordered, washed
    // surface stays cohesive — full-opacity headers on a tinted strip already
    // read clearly. Per-column `header.effect` (carried in `rest.effect`)
    // still wins via the spread below.
    const baseHeaderEffect = useMemo<IReqoreEffect>(
      () => ({
        uppercase: true,
        weight: 'thick',
        textSize: getOneLessSize(size),
        spaced: 1,
        ...(parentMinimal ? { opacity: 0.7 } : {}),
        ...parentHeaderEffect,
      }),
      [size, parentMinimal, parentHeaderEffect]
    );

    /* What a header cell hands the button and the menus it draws keeps its identity while what it is made
       of does: the button and the dropdown are memo components, and a handler or an object made anew on
       every render (DeepScan: REACT_INEFFICIENT_PURE_COMPONENT_PROP) drew them again each time the cell
       was, for nothing - another column sorted, a column resized. */
    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        if (sortable && event.metaKey) {
          onSortChange?.(dataId);
        }

        onClick?.(event);
      },
      [sortable, onSortChange, dataId, onClick]
    );
    const handleFilterChange = useCallback(
      (value: string) => {
        onFilterChange?.(dataId, value);
      },
      [onFilterChange, dataId]
    );
    const hasFilter = filter != null && filter !== '';
    const filterInputProps = useMemo<IReqoreDropdownProps['inputProps']>(
      () => ({ intent: hasFilter ? 'info' : undefined }),
      [hasFilter]
    );
    // a cell is told how the table is sorted only when the table sorts: there may be nothing to read
    const isSortedBy = !!sortable && sortData?.by === dataId;
    const sortDirection = sortData?.direction;
    const menuEffect = useMemo<IReqoreEffect>(
      () => ({
        glow: hasFilter
          ? {
              color: 'info',
              opacity: 1,
              inset: true,
              size: 1,
            }
          : undefined,
        gradient:
          isSortedBy && sortIndicator !== 'arrow'
            ? {
                direction: `to ${sortDirection === 'desc' ? 'top' : 'bottom'}`,
                colors: {
                  0: 'main:lighten:2',
                  30: 'main:lighten:2',
                  150: 'info:darken:3',
                },
              }
            : undefined,
        ...ownEffect,
      }),
      [hasFilter, isSortedBy, sortDirection, sortIndicator, ownEffect]
    );
    // `sortIndicator: 'arrow'` says the sort with an arrow beside the label, in place of the wash.
    const sortArrowIcon =
      sortIndicator === 'arrow' && isSortedBy
        ? sortDirection === 'desc'
          ? 'ArrowDownLine'
          : 'ArrowUpLine'
        : undefined;
    const buttonEffect = useMemo<IReqoreEffect>(
      () => ({ ...baseHeaderEffect, ...ownEffect }),
      [baseHeaderEffect, ownEffect]
    );

    return (
      <StyledHeaderResizable
        {...({ $pin: pin, $pinEdge: pinEdge, $minimal: parentMinimal } as any)}
        data-reqore-table-column-id={hasColumns ? undefined : dataId}
        {...{ [TABLE_PIN_ATTRIBUTE]: pin }}
        minWidth={minWidth ?? renderedWidth}
        maxWidth={maxWidth}
        onResize={(_event, _direction, _component) => {
          onColumnsUpdate?.(dataId, 'resizedWidth', parseInt(_component.style.width));
        }}
        // A press on the column's resize handle resizes the column; it does not pull the table.
        handleClasses={{ right: 'reqore-no-drag-scroll' }}
        handleComponent={{
          right: (
            <StyledTableHeaderResize
              className='reqore-table-header-resize'
              $minimal={parentMinimal || !dividers}
            />
          ),
        }}
        style={{
          overflow: 'hidden',
          flexGrow: grow,
          ...pinStyle,
        }}
        size={{
          width: renderedWidth,
          height: undefined,
        }}
        enable={{
          right: resizable,
        }}
      >
        <>
          <ReqoreControlGroup fluid stack rounded={false} fill style={{ height: '100%' }}>
            {content ? (
              content
            ) : (
              <>
                {count(items) ? (
                  <ReqoreDropdown<IReqoreButtonProps>
                    className={`${
                      className || ''
                    } reqore-table-header-cell-options reqore-table-header-cell`}
                    compact
                    size={size}
                    rounded={false}
                    filterable={filterable}
                    filterPlaceholder={filterPlaceholder || columnFilterPlaceholder}
                    filter={filter}
                    onFilterChange={handleFilterChange}
                    items={items}
                    showCaret={false}
                    textAlign={align}
                    readOnlyOnEmpty
                    onBeforeOpen={opensUnlessSorting}
                    inputProps={filterInputProps}
                    onClick={handleClick}
                    labelEffect={baseHeaderEffect}
                    {...rest}
                    tooltip={tooltip}
                    rightIcon={sortArrowIcon ?? rest.rightIcon}
                    effect={menuEffect}
                  />
                ) : (
                  <ReqoreButton
                    className={`${
                      className || ''
                    } reqore-table-header-cell-options reqore-table-header-cell`}
                    compact
                    size={size}
                    rounded={false}
                    textAlign={align}
                    onClick={handleClick}
                    {...rest}
                    tooltip={tooltip}
                    effect={buttonEffect}
                  />
                )}
              </>
            )}
            {content && (filterable || hideable || resizable) ? (
              <ReqoreDropdown<IReqoreButtonProps>
                icon='More2Line'
                className='reqore-table-header-cell-options'
                fixed
                compact
                buttonStyle={OPTIONS_BUTTON_STYLE}
                size={size}
                rounded={false}
                intent={hasFilter || (isSortedBy && sortIndicator !== 'arrow') ? 'info' : rest.intent}
                filterable={filterable}
                filterPlaceholder={filterPlaceholder || columnFilterPlaceholder}
                filter={filter}
                inputProps={filterInputProps}
                onFilterChange={handleFilterChange}
                items={items}
              />
            ) : null}
          </ReqoreControlGroup>
        </>
      </StyledHeaderResizable>
    );
  }
);
