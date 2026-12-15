import { TReqoreFilterRanking, asSearchText, rankByQuery } from '../../helpers/search';
import classNames from 'classnames';
import { map, orderBy, size } from 'lodash';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { useUpdateEffect } from 'react-use';
import { css } from 'styled-components';
import { ReqoreErrorBoundary, ReqoreP, useReqoreProperty } from '../..';
import { TReqorePaginationType } from '../../constants/paging';
import {
  NO_ITEMS_MESSAGE,
  SEARCH_EMPTY_FOR,
  SEARCH_EMPTY_HINT,
  SEARCH_EMPTY_MESSAGE,
} from '../../constants/emptyState';
import { PADDING_FROM_SIZE } from '../../constants/sizes';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IReqoreTheme } from '../../constants/theme';
import { getPanelHairlineColor } from '../../helpers/colors';
import { ReqorePaginationContainer } from '../../containers/Paging';
import styled, { omitStyleProps } from '../../helpers/styled';
import { useQueryWithDelay } from '../../hooks/useQueryWithDelay';
import { IReqoreComponent } from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { IReqoreColumnsProps, StyledColumns } from '../Columns';
import ReqoreControlGroup from '../ControlGroup';
import ReqoreInput, { IReqoreInputProps } from '../Input';
import ReqoreMessage from '../Message';
import {
  IReqorePanelAction,
  IReqorePanelProps,
  IReqorePanelSubAction,
  ReqorePanel,
  ReqorePanelSkeleton,
} from '../Panel';
import { ReqoreSkeleton } from '../Skeleton';
import { ReqoreVerticalSpacer } from '../Spacer';
import {
  clampZoom,
  getZoomActions,
  getZoomSize,
  getZoomWidth,
  sizeToZoom,
  sortTableData,
  TReqoreZoom,
} from '../Table/helpers';
import { IReqoreCollectionItemProps, ReqoreCollectionItem } from './item';
import { useUppercaseLabels } from '../../hooks/useUppercaseLabels';
import type { IReqoreEffect } from '../Effect';

const CollectionGroupHeader = memo(
  ({ name, effect }: { name: string; effect?: IReqoreEffect }) => {
    const upper = useUppercaseLabels();
    return (
      <ReqoreP
        style={{ gridColumn: '1 / -1' }}
        effect={{
          opacity: 0.8,
          uppercase: upper,
          weight: 'bold',
          textSize: 'small',
          spaced: upper ? 1 : 0,
          ...effect,
        }}
      >
        {name}
      </ReqoreP>
    );
  }
);

export type TReqoreCollectionActions = (IReqorePanelAction & { position?: 'left' | 'right' })[];

export interface IReqoreCollectionGroup extends IReqorePanelProps {
  /**
   * The group's place among the groups: they are drawn by it, lowest first, and those at one place by
   * name, in the collection's sort. A group with none is at 0, so a negative place puts a group before
   * them and a positive one after them, in either sort ("Other applications" last, under the business
   * categories). The items in no group ('Ungrouped') lead unless they are given a place.
   */
  order?: number;
}

export type TReqoreCollectionGroups = Record<string, IReqoreCollectionGroup>;

/** The name the items in no group are gathered under. */
const UNGROUPED = 'Ungrouped';

/**
 * How two groups are ordered: by their place (`order`; 0 where none is given, the items in no group
 * first), then by name in the sort's direction. The direction turns the names only, never the places.
 */
export const compareCollectionGroups = (
  a: string,
  b: string,
  groups: TReqoreCollectionGroups | undefined,
  sort: 'asc' | 'desc' | undefined
): number => {
  const place = (name: string) =>
    groups?.[name]?.order ?? (name === UNGROUPED ? -Infinity : 0);
  const [placeA, placeB] = [place(a), place(b)];

  if (placeA !== placeB) {
    return placeA < placeB ? -1 : 1;
  }

  return sort === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
};

export interface IReqoreCollectionProps
  extends IReqoreComponent,
    Omit<IReqorePanelProps, 'actions'>,
    IReqoreColumnsProps {
  items?: IReqoreCollectionItemProps[];
  inputProps?: IReqoreInputProps;
  inputInTitle?: boolean;

  actions?: TReqoreCollectionActions;

  sortButtonProps?: IReqorePanelAction;
  displayButtonProps?: IReqorePanelSubAction;
  stacked?: boolean;
  rounded?: boolean;
  height?: string;
  fill?: boolean;
  maxItemHeight?: number;

  defaultQuery?: string;
  defaultZoom?: TReqoreZoom;
  defaultSort?: 'asc' | 'desc';
  defaultSortBy?: string;

  sortKeys?: Record<string, string>;
  sortByGroupFirst?: boolean;
  /** Optional configuration for groups referenced by `item.groups[]`.
   *  Keys match group names found on items. Groups without an entry render
   *  with the default (flat header) styling for back-compat. */
  groups?: TReqoreCollectionGroups;
  /**
   * The effect of every group heading, over the default (bold, small, 0.8 opacity, and uppercase
   * when the theme sets labels in uppercase); a group's own `groups[name].labelEffect` still wins.
   * One heading style for the whole collection, without listing every group by name.
   */
  groupLabelEffect?: IReqoreEffect;

  filterable?: boolean;
  /**
   * How items that pass the search are ordered while the box has text. `'none'`
   * (default) keeps the collection's own order — the search only narrows. `'relevance'`
   * ranks the matches by label first, then badge, content, expanded content and
   * `searchString`, exact before prefix before mention, and takes precedence over the
   * collection's sort while the query is active (the sort returns when it is cleared).
   */
  filterRanking?: TReqoreFilterRanking;
  sortable?: boolean;
  zoomable?: boolean;

  showAs?: 'list' | 'grid';
  showLayoutSwitch?: boolean;
  showSelectedFirst?: boolean;
  selectedIcon?: IReqoreIconName;
  searchDelay?: number;

  contentRenderer?: (
    children: React.ReactNode,
    items: IReqoreCollectionItemProps[],
    searchInput?: React.ReactNode
  ) => React.ReactNode;

  onQueryChange?: (query: string | number) => void;

  /**
   * What a collection says when a search has hidden all its items; the search follows it on a line
   * of its own. By default the collection names it in its sentence, `'Nothing to show for:
   * “invoices”'`, and says `'Try another search, or fewer filters.'` under it; emptied by a filter of
   * the page's own (`filtered`), it says `'Nothing to show. Try another search, or fewer filters.'`.
   */
  emptyMessage?: string;
  /**
   * What a collection with no items says when nobody has searched it: an empty list must not ask
   * the reader to change a search they never made. Defaults to the caller's `emptyMessage` where
   * one is given (it was shown in both cases before), otherwise `'Nothing here yet.'`.
   */
  noItemsMessage?: string;
  /**
   * A filter the page draws itself (its own toolbar, not this collection's search) is narrowing `items`: an empty
   * collection then says `emptyMessage`, with the search icon, as it does when its own search emptied it, and
   * not that there is nothing yet (a support queue filtered to empty, say).
   */
  filtered?: boolean;
  sortButtonTooltip?: (sort?: 'asc' | 'desc') => string;
  displayButtonTooltip?: (display?: 'list' | 'grid') => string;
  inputPlaceholder?: (items?: IReqoreCollectionItemProps[]) => string;
  /**
   * Label for the "Sort by" divider that heads the sort menu. Defaults to
   * `'Sort by'`. Override to translate the sort menu heading — the sort-key
   * options themselves are already consumer-supplied via `sortKeys`.
   */
  sortByLabel?: string;

  paging?: TReqorePaginationType<IReqoreCollectionItemProps>;
}

/** A stacked collection's corner when the theme names no `panel.radius`. */
const STACKED_RADIUS = 10;

/**
 * The corner of a stacked collection: the square rows are clipped into one rounded block, which
 * takes the theme's one card corner (`theme.panel.radius`) like every other panel. Its rows clear
 * it (`enclosingRadius`).
 */
const getStackedRadius = (theme?: IReqoreTheme): number => theme?.panel?.radius ?? STACKED_RADIUS;

export const StyledCollectionWrapper = styled(StyledColumns).withConfig({
  shouldForwardProp: omitStyleProps('fill', 'height', '$rows', '$radius'),
})<{ $rows?: boolean; $radius?: number }>`
  height: ${({ height }) => (height ? `${height}` : 'auto')};
  flex: ${({ fill }) => (fill ? 1 : undefined)};

  ${({ rounded, stacked, $radius }: IReqoreCollectionProps & { $radius?: number }) =>
    (!rounded || stacked) &&
    css`
      border-radius: ${stacked && rounded ? `${$radius ?? STACKED_RADIUS}px` : undefined};
    `}

  /* Stacked items in one column are one block: its rows divided by the panel hairline.
     Without it, flat items lay one under another with nothing between them, and a list of
     three-line items read as one long column of text. A grid is not rows, so it is left as is. */
  ${({ $rows, theme }: { $rows?: boolean; theme: IReqoreTheme }) =>
    $rows &&
    css`
      & > .reqore-collection-item + .reqore-collection-item {
        border-top: 1px solid ${getPanelHairlineColor(theme)};
      }
    `}

  overflow: auto;
  position: relative;
`;

/**
 * The column width each zoom level lays out at — the shared scale's widths, re-exported
 * here because this module has always published them under this name.
 */
export { zoomToWidth } from '../Table/helpers';

export const ReqoreCollection = memo(
  ({
    items,
    stacked,
    rounded = true,
    fill,
    maxItemHeight,
    filterable,
    filterRanking = 'none',
    inputInTitle = true,

    sortable,
    zoomable,

    defaultZoom,
    showSelectedFirst,
    inputProps,
    sortButtonProps,
    displayButtonProps,
    labelSize = 2,
    showAs = 'grid',
    showLayoutSwitch = true,
    selectedIcon,
    flat = true,
    minimal,
    transparent = true,

    defaultQuery,
    defaultSort = 'asc',
    defaultSortBy = 'label',

    skeleton,

    sortKeys = {},
    sortByGroupFirst = true,
    groups: groupsConfig,
    groupLabelEffect,

    onQueryChange,
    contentRenderer = (children, _items, searchInput) => (
      <>
        {searchInput}
        {!!searchInput && <ReqoreVerticalSpacer height={PADDING_FROM_SIZE.normal} />}
        {children}
      </>
    ),
    searchDelay = 300,
    emptyMessage: emptyMessageProp,
    noItemsMessage: noItemsMessageProp,
    filtered,
    sortButtonTooltip = (sort) => (sort === 'desc' ? 'Sort ascending' : 'Sort descending'),
    displayButtonTooltip = (display) => (display === 'grid' ? 'Show as list' : 'Show as grid'),
    inputPlaceholder = (items) => `Search in ${size(items)} items`,
    sortByLabel = 'Sort by',
    paging,
    height,

    // Columns props
    minColumnWidth,
    maxColumnWidth,
    columns,
    alignItems,
    columnsGap = '10px',

    errorBoundaryOptions,

    children,

    ...rest
  }: IReqoreCollectionProps) => {
    const uppercaseLabels = useUppercaseLabels();
    const theme = useReqoreTheme();
    const stackedRadius = getStackedRadius(theme);
    const [_showAs, setShowAs] = useState<'list' | 'grid'>(showAs);
    const [sort, setSort] = useState<'asc' | 'desc'>(defaultSort);
    const [sortBy, setSortBy] = useState<string>(defaultSortBy);
    const [contentRef, setContentRef] = useState<HTMLDivElement>(undefined);
    const isMobile = useReqoreProperty('isMobile');
    const [zoom, setZoom] = useState<number>(clampZoom(defaultZoom ?? sizeToZoom.normal));
    // The size the collection paints at, and the width its columns lay out at, for any
    // level of the shared zoom scale. `??` so `defaultZoom={0}` is honoured.
    const zoomSize = getZoomSize(zoom);
    const zoomWidth = getZoomWidth(zoom);

    const { query, setQuery, preQuery, setPreQuery } = useQueryWithDelay(
      defaultQuery,
      searchDelay,
      onQueryChange
    );
    /* The search sentence only while a search is what emptied the list: many lists in an app with no message
       of their own told a reader to change a search they never typed (a list of variables, say). */
    const searched = String(query ?? '') !== '' || !!filtered;
    // what the reader typed, which the collection names (a page's own filter it cannot)
    const searchedFor = String(query ?? '');
    const emptyText = searched
      ? (emptyMessageProp ?? SEARCH_EMPTY_MESSAGE)
      : (noItemsMessageProp ?? emptyMessageProp ?? NO_ITEMS_MESSAGE);

    useUpdateEffect(() => {
      setShowAs(showAs);
    }, [showAs]);

    const sortedItems: IReqoreCollectionItemProps[] = useMemo(() => {
      if (!size(items)) {
        return [];
      }

      const _sortBy = !!sortKeys[sortBy] ? (v) => v?.metadata?.[sortBy] : sortBy;

      if (!_sortBy && !showSelectedFirst) {
        return items;
      }

      const sortConfig = sortByGroupFirst
        ? { by: 'group', thenBy: _sortBy, direction: sort }
        : { by: _sortBy, thenBy: 'group', direction: sort };

      if (showSelectedFirst) {
        // Filter out the selected items
        const selectedItems = items.filter((item) => item.selected);
        // Filter out the unselected items
        const unselectedItems = items.filter((item) => !item.selected);
        // Sort the selected items
        const sortedSelectedItems = sortTableData(selectedItems, sortConfig);
        // Sort the unselected items
        const sortedUnselectedItems = sortTableData(unselectedItems, sortConfig);

        return [...sortedSelectedItems, ...sortedUnselectedItems];
      }

      return sortTableData(items, sortConfig);
    }, [items, sort, sortBy, showSelectedFirst, sortable, sortByGroupFirst]);

    const filteredItems: IReqoreCollectionItemProps[] = useMemo(() => {
      if (!filterable || query === '') {
        return sortedItems;
      }

      const matches = sortedItems.filter((item) => {
        const text = `${item.label}${item.content?.toString()}${item.expandedContent?.toString()}${
          item.searchString || ''
        }`;

        if (!text) {
          return false;
        }

        return text.toString().toLowerCase().indexOf(query.toLowerCase()) !== -1;
      });

      if (filterRanking !== 'relevance') {
        return matches;
      }

      // Opted-in relevance: the reader asked for a thing by name and expects the
      // cards called that first; the sorted order still decides between equal matches.
      return rankByQuery(matches, query.toString().toLowerCase(), [
        (item) => asSearchText(item.label),
        (item) => asSearchText(item.badge),
        (item) => asSearchText(item.content),
        (item) => asSearchText(item.expandedContent),
        (item) => item.searchString,
      ]);
    }, [items, query, sortedItems, filterRanking]);

    const handlePreQueryChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
      setPreQuery(event.target.value);
    }, []);

    const handlePreQueryClearClick = useCallback(() => {
      setQuery('');
      setPreQuery('');
    }, []);

    const finalActions: TReqoreCollectionActions = useMemo(() => {
      const leftActions: TReqoreCollectionActions = (rest.actions || []).filter(
        (action) => action.position !== 'right'
      );
      const rightActions: TReqoreCollectionActions = (rest.actions || []).filter(
        (action) => action.position === 'right'
      );
      const actions: TReqoreCollectionActions = [];

      const toolbarGroup: IReqorePanelAction = {
        responsive: false,
        icon: 'MoreLine',
        className: 'reqore-collection-more',
        actions: [],
      };

      if (showLayoutSwitch) {
        toolbarGroup.actions = [
          {
            icon: _showAs === 'grid' ? 'ListUnordered' : 'GridLine',
            onClick: () => setShowAs(_showAs === 'grid' ? 'list' : 'grid'),
            tooltip: displayButtonTooltip(_showAs),
            label: displayButtonTooltip(_showAs),
            disabled: !size(filteredItems),
            ...displayButtonProps,
          },
        ];
      }

      if (zoomable) {
        toolbarGroup.actions = [
          ...toolbarGroup.actions,
          { divider: true, line: true },
          ...getZoomActions('reqore-collection', zoom, setZoom, true),
        ];
      }

      if (filterable && inputInTitle) {
        actions.push({
          as: ReqoreInput,
          props: {
            key: 'search',
            fixed: false,
            placeholder: inputPlaceholder(items),
            onClearClick: () => {
              setQuery('');
              setPreQuery('');
            },
            onChange: handlePreQueryChange,
            value: preQuery,
            icon: 'Search2Line',
            minimal: false,
            ...inputProps,
          },
        });
      }

      if (sortable) {
        const _sortKeys = {
          label: 'Label',
          intent: 'Intent',
          ...sortKeys,
        };

        rightActions.push({
          icon: sort === 'desc' ? 'SortDesc' : 'SortAsc',
          tooltip: sortButtonTooltip(sort),
          className: 'reqore-collection-sort',
          fixed: true,
          fluid: false,
          disabled: !size(filteredItems),
          actions: [
            {
              divider: true,
              label: sortByLabel,
              dividerAlign: 'left',
              minimal: true,
              dividerPadded: 'bottom',
            },
            ...map(
              _sortKeys,
              (label, key): IReqorePanelSubAction => ({
                label,
                selected: sortBy === key,
                onClick: () => {
                  setSortBy(key);
                  setSort(sort === 'desc' ? 'asc' : 'desc');
                },
              })
            ),
          ],
          ...sortButtonProps,
        });
      }

      if (size(toolbarGroup.actions)) {
        return [...leftActions, ...actions, ...rightActions, toolbarGroup];
      }

      return [...leftActions, ...actions, ...rightActions];
    }, [
      filterable,
      preQuery,
      query,
      rest.actions,
      _showAs,
      sort,
      sortable,
      filteredItems,
      isMobile,
      zoom,
      zoomable,
      showLayoutSwitch,
    ]);

    const renderContent = useCallback(() => {
      return contentRenderer(
        <ReqorePaginationContainer
          key='paging-container'
          items={filteredItems}
          type={paging}
          size={rest.size}
          scrollContainer={contentRef}
        >
          {(_items, _children, { applyPaging }) =>
            !size(applyPaging(filteredItems)) ? (
              children || (
                <ReqoreMessage
                  flat
                  icon={searched ? 'Search2Line' : 'InboxLine'}
                  className={classNames(
                    'reqore-collection-empty',
                    searched && 'reqore-collection-empty-searched'
                  )}
                >
                  {searchedFor && emptyMessageProp === undefined ? null : emptyText}
                  {searchedFor ? (
                    /* What emptied the list, after what it emptied, and how to get the items back:
                       "Nothing to show for: “invoices”". A host's own `emptyMessage` is said as it is,
                       and the search follows on a line of its own. */
                    <ReqoreControlGroup
                      vertical
                      gapSize='small'
                      className='reqore-collection-empty-searches'
                    >
                      <span className='reqore-collection-empty-for'>
                        {emptyMessageProp === undefined ? `${SEARCH_EMPTY_FOR} ` : null}
                        <span>“{searchedFor}”</span>
                      </span>
                      {emptyMessageProp === undefined ? (
                        <span className='reqore-collection-empty-hint'>{SEARCH_EMPTY_HINT}</span>
                      ) : null}
                    </ReqoreControlGroup>
                  ) : null}
                </ReqoreMessage>
              )
            ) : (
              <StyledCollectionWrapper
                columns={columns || (_showAs === 'grid' ? 'auto-fit' : 1)}
                columnsGap={stacked ? '0px' : columnsGap}
                rounded={rounded}
                stacked={stacked}
                $radius={stackedRadius}
                $rows={stacked && (columns || (_showAs === 'grid' ? 'auto-fit' : 1)) === 1}
                fill={fill}
                ref={setContentRef}
                height={height}
                alignItems={alignItems}
                minColumnWidth={minColumnWidth || zoomWidth}
                maxColumnWidth={maxColumnWidth}
                className='reqore-collection-content'
              >
                {(() => {
                  const pagedItems = applyPaging(filteredItems);

                  // When sortByGroupFirst is false, render items in flat
                  // sorted order with inline group headers when the group
                  // changes, preserving the primary sort field order
                  if (!sortByGroupFirst) {
                    let lastGroup: string | undefined;

                    return pagedItems.map((item, index) => {
                      const group = item.groups && !paging ? item.groups[0] : undefined;
                      const showHeader = group && group !== UNGROUPED && group !== lastGroup;

                      if (group) {
                        lastGroup = group;
                      }

                      return (
                        <React.Fragment key={index}>
                          {showHeader && (
                            <CollectionGroupHeader name={group} effect={groupLabelEffect} />
                          )}
                          <ReqoreErrorBoundary {...errorBoundaryOptions}>
                            <ReqoreCollectionItem
                              size={zoomSize}
                              responsiveTitle={false}
                              {...item}
                              icon={item.icon || (item.selected ? selectedIcon : undefined)}
                              rounded={!stacked}
                              enclosingRadius={stacked && rounded ? stackedRadius : undefined}
                              maxContentHeight={maxItemHeight}
                            />
                          </ReqoreErrorBoundary>
                        </React.Fragment>
                      );
                    });
                  }

                  // Group items by their 'groups' property
                  // Groups is a list of strings, so an item can be in multiple groups
                  // Sort the groups based on defaultSort
                  const grouped = pagedItems.reduce((acc, item) => {
                    const groups = item.groups && !paging ? item.groups : [UNGROUPED];

                    groups.forEach((group) => {
                      if (!acc[group]) {
                        acc[group] = [];
                      }

                      acc[group].push(item);
                    });

                    return acc;
                  }, {} as Record<string, IReqoreCollectionItemProps[]>);

                  // Apply default sorting to the grouped items
                  if (defaultSort) {
                    Object.keys(grouped).forEach((group) => {
                      grouped[group] = orderBy(grouped[group], defaultSort);
                    });
                  }

                  // The groups by their place, then by name; 'Ungrouped' first unless it is given one
                  const orderedGrouped = Object.keys(grouped)
                    .sort((a, b) => compareCollectionGroups(a, b, groupsConfig, defaultSort))
                    .reduce((acc, group) => {
                      acc[group] = grouped[group];
                      return acc;
                    }, {} as Record<string, IReqoreCollectionItemProps[]>);

                  // Render groups
                  return Object.entries(orderedGrouped).map(([groupName, groupItems]) => {
                    // its place is the collection's to read, never its panel's
                    const { order: _order, ...groupConfig } = groupsConfig?.[groupName] ?? {};
                    const itemsNodes = groupItems.map((item, index) => (
                      <ReqoreErrorBoundary {...errorBoundaryOptions} key={index}>
                        <ReqoreCollectionItem
                          size={zoomSize}
                          responsiveTitle={false}
                          {...item}
                          icon={item.icon || (item.selected ? selectedIcon : undefined)}
                          rounded={!stacked}
                          enclosingRadius={stacked && rounded ? stackedRadius : undefined}
                          maxContentHeight={maxItemHeight}
                        />
                      </ReqoreErrorBoundary>
                    ));

                    if (groupName === UNGROUPED) {
                      return <React.Fragment key={groupName}>{itemsNodes}</React.Fragment>;
                    }

                    return (
                      <ReqorePanel
                        transparent
                        flat
                        minimal
                        padded={false}
                        size='small'
                        label={groupName}
                        {...groupConfig}
                        labelEffect={{
                          opacity: 0.8,
                          uppercase: uppercaseLabels,
                          weight: 'bold',
                          textSize: 'small',
                          spaced: uppercaseLabels ? 1 : 0,
                          ...groupLabelEffect,
                          ...groupConfig?.labelEffect,
                        }}
                        key={groupName}
                        style={{ gridColumn: '1 / -1', ...groupConfig?.style }}
                        className={`reqore-collection-group ${groupConfig?.className ?? ''}`.trim()}
                      >
                        <StyledCollectionWrapper
                          columns={columns || (_showAs === 'grid' ? 'auto-fill' : 1)}
                          columnsGap={stacked ? '0px' : columnsGap}
                          rounded={rounded}
                          stacked={stacked}
                          $radius={stackedRadius}
                          $rows={
                            stacked && (columns || (_showAs === 'grid' ? 'auto-fill' : 1)) === 1
                          }
                          alignItems={alignItems}
                          minColumnWidth={minColumnWidth || zoomWidth}
                          maxColumnWidth={maxColumnWidth || zoomWidth}
                          className='reqore-collection-group-content'
                        >
                          {itemsNodes}
                        </StyledCollectionWrapper>
                      </ReqorePanel>
                    );
                  });
                })()}
              </StyledCollectionWrapper>
            )
          }
        </ReqorePaginationContainer>,
        filteredItems,
        !inputInTitle && filterable ? (
          <ReqoreControlGroup>
            <ReqoreInput
              key='search'
              fixed={false}
              placeholder={inputPlaceholder(items)}
              onClearClick={handlePreQueryClearClick}
              onChange={handlePreQueryChange}
              value={preQuery}
              icon='Search2Line'
              minimal={false}
              size={rest.size}
              {...inputProps}
            />
          </ReqoreControlGroup>
        ) : undefined
      );
    }, [
      contentRenderer,
      filteredItems,
      _showAs,
      columnsGap,
      emptyText,
      emptyMessageProp,
      searched,
      searchedFor,
      maxItemHeight,
      rest,
      rounded,
      selectedIcon,
      stacked,
      stackedRadius,
      zoom,
      groupsConfig,
    ]);

    const contentStyle = useMemo(
      () => ({
        overflow: fill ? 'hidden' : 'auto',
        display: 'flex',
        flexFlow: 'column',
      }),
      [fill]
    );

    if (skeleton) {
      return (
        <ReqorePanelSkeleton size={rest.size}>
          <StyledCollectionWrapper
            columns={columns || (_showAs === 'grid' ? 'auto-fit' : 1)}
            columnsGap={stacked ? '0px' : columnsGap}
            rounded={rounded}
            stacked={stacked}
            $radius={stackedRadius}
            fill={fill}
            height={height}
            alignItems={alignItems}
            minColumnWidth={minColumnWidth || zoomWidth}
            maxColumnWidth={maxColumnWidth}
            className='reqore-collection-content'
          >
            <ReqoreSkeleton height='100px' width='100%' />
            <ReqoreSkeleton height='100px' width='100%' />
            <ReqoreSkeleton height='100px' width='100%' />
          </StyledCollectionWrapper>
        </ReqorePanelSkeleton>
      );
    }

    return (
      <ReqorePanel
        {...rest}
        // The toolbar holds a SEARCH INPUT, which is the one kind of action with no useful width
        // of its own — it is worth exactly as much as it is given. Panel's action group is
        // content-sized by default so that buttons cannot starve a title, and a content-sized
        // group leaves this input at its placeholder width (measured: 264px, against 1795px when
        // the group stretched). Opting this group back into growing is what gives the input room;
        // Panel still caps the group at half the bar, so the title keeps its share either way.
        responsiveActionsWrapperProps={{
          ...rest.responsiveActionsWrapperProps,
          fluid: filterable && inputInTitle ? true : rest.responsiveActionsWrapperProps?.fluid,
        }}
        labelSize={labelSize}
        fill={fill}
        contentStyle={contentStyle}
        transparent={transparent}
        minimal={minimal}
        flat={flat}
        actions={finalActions}
        className={`reqore-collection ${rest.className || ''}`}
      >
        {renderContent()}
      </ReqorePanel>
    );
  }
);
