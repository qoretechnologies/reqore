import { isArray, isObject, pickBy } from 'lodash';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useMeasuredSize } from '../../hooks/useMeasuredSize';
import { css } from 'styled-components';
import { IReqoreTabsListItem, IReqoreTabsProps } from '.';
import { ReqorePopover } from '../..';
import {
  GAP_FROM_SIZE,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  TSizes,
} from '../../constants/sizes';
import { IReqoreBreadcrumbsTheme, IReqoreCustomTheme, IReqoreTheme } from '../../constants/theme';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import {
  changeLightness,
  getColorFromMaybeString,
  getMainBackgroundColor,
  getNthGradientColor,
} from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import {
  badgeNeedsAttention,
  badgeWidthKey,
  foldToFitWithLabel,
  shortFoldLabel,
} from '../../helpers/fold';
import { getLayoutScale } from '../../helpers/layout';
import { getControlTextSize } from '../../helpers/typeScale';
import { calculateStringSizeInPixels, getOneLessSize } from '../../helpers/utils';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IReqoreBreadcrumbItem } from '../Breadcrumbs';
import { IReqoreButtonProps } from '../Button';
import { getPrimaryGradient, TReqoreHexColor } from '../Effect';
import ReqoreMenu from '../Menu';
import ReqoreMenuItem, { IReqoreMenuItemProps } from '../Menu/item';
import { StyledPopover } from '../Popover';
import { IReqoreTagProps } from '../Tag';
import ReqoreTabsListItem, { IReqoreTabListItemProps, StyledTabListItem } from './item';

export interface IReqoreTabsListProps
  extends IReqoreTabsProps,
    React.HTMLAttributes<HTMLDivElement> {
  /** In a shared row, reserve the measured width of all visible labels before folding. */
  sharedRow?: boolean;
  onTabChange?: (tabId: string | number) => any;
  children?: any;
  customTheme?: IReqoreCustomTheme | IReqoreBreadcrumbsTheme;
}

export interface IReqoreTabsListStyle extends Omit<IReqoreTabsListProps, 'tabs'> {
  theme: IReqoreTheme;
  /** Tabs that do not fit wrap onto more lines (`overflow='wrap'`). */
  $wraps?: boolean;
}

export const StyledReqoreTabsList = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('fill', 'width'),
})<IReqoreTabsListStyle>`
  ${({
    theme,
    fill,
    vertical,
    size,
    padded,
    flat,
    activeTabMarker,
    currentTabColor,
    width,
    $wraps,
  }) => css`
    height: ${vertical ? '100%' : undefined};
    width: ${vertical ? width || '200px' : '100%'};
    flex-flow: ${vertical ? 'column' : 'row'};
    display: flex;
    align-items: center;

    gap: ${GAP_FROM_SIZE[size]}px;

    ${padded &&
    css`
      padding: 0 ${PADDING_FROM_SIZE[size]}px;
    `}

    ${/* A `line` marker always wants the strip's edge rule for the bar to sit on,
        even when the tabs themselves are flat — that pairing IS the underline
        tab. Boxing each tab (`flat={false}`) would fight the bar instead.

        With a `line` marker the rule stays a NEUTRAL hairline off the background:
        it spans every tab, so tinting it with the active tab's intent would repaint
        the whole strip on each selection. Only the active tab's bar carries colour. */
    (!flat || activeTabMarker === 'line') &&
    css`
    border-${vertical ? 'right' : 'bottom'}: 1px solid ${
      activeTabMarker === 'line'
        ? changeLightness(getMainBackgroundColor(theme), 0.16)
        : changeLightness(currentTabColor, 0.175)
    };
    `}


    ${fill &&
    css`
      justify-content: space-around;
    `}

    ${/* Wrapped (overflow='wrap'): every tab stays in the row, on as many lines as they take, and
        a tab wider than the row shrinks to it, its label cut by its ellipsis. */
    $wraps &&
    css`
      flex-wrap: wrap;
      align-content: flex-start;

      > ${StyledTabListItem} {
        flex-shrink: 1;
        min-width: 0;
        max-width: 100%;

        > * {
          min-width: 0;
          max-width: 100%;
        }
      }
    `}

    ${StyledPopover} {
      > ${StyledTabListItem} {
        height: 100%;
      }
    }
  `}
`;

/** Absolute ceiling so the overflow menu stays compact even on a tall monitor. */
const TABS_OVERFLOW_MENU_MAX_HEIGHT_PX = 520;
/**
 * Vertical space reserved above + below the menu so it never runs to the very
 * edges of the viewport — roughly a top bar + the tab strip + a small gap (for
 * scale, a `normal` tab is 40px and `big` 50px, see `TABS_SIZE_TO_PX`).
 *
 * NOTE: this is a heuristic, and the cap is viewport-relative, not
 * trigger-relative. Popper flips the popover's placement when there's no room,
 * but the height does not shrink to the exact space around the "More" button —
 * so a tab strip nested very low in a tall, scrolling page can still want a
 * taller menu than fits. Those cases should override via
 * `overflowMenuProps={{ maxHeight }}` (a fully dynamic cap would need a Popper
 * size modifier, which this component does not use).
 */
const TABS_OVERFLOW_MENU_VIEWPORT_MARGIN_PX = 96;

/**
 * Viewport-safe default height cap for the overflow `More` menu. Without it a
 * tab strip with many overflowed tabs renders a menu taller than the viewport,
 * pushing its lower items off-screen with no way to reach them. `min(...)`
 * keeps short menus compact while never exceeding the available height.
 */
export const DEFAULT_TABS_OVERFLOW_MENU_MAX_HEIGHT = `min(${TABS_OVERFLOW_MENU_MAX_HEIGHT_PX}px, calc(100vh - ${TABS_OVERFLOW_MENU_VIEWPORT_MARGIN_PX}px))`;

const isTabHidden = (items: IReqoreTabsListItem[], activeTab?: string | number) =>
  items.find((item) => item?.id === activeTab);

/** The "More" tab's label: fixed, or worded from the tabs folded into it. */
export type TReqoreTabsOverflowLabel = string | number | ((folded: IReqoreTabsListItem[]) => string);

const getMoreLabel = (
  items: IReqoreTabsListItem[],
  activeTab?: string | number,
  overflowLabel: TReqoreTabsOverflowLabel = 'More',
  /** A function's label in its short form ("+3"), when the strip does not fit with it in full. */
  short = false
) => {
  if (isTabHidden(items, activeTab)) {
    return isTabHidden(items, activeTab)?.label;
  }

  if (typeof overflowLabel === 'function') {
    return short ? shortFoldLabel(items) : overflowLabel(items);
  }
  return overflowLabel;
};

/** A fold's name when it shows its label in its short form ("+4"): the label in full, what it holds. */
const getFoldName = (
  items: IReqoreTabsListItem[],
  activeTab: string | number | undefined,
  overflowLabel: TReqoreTabsOverflowLabel | undefined,
  short: boolean
) => {
  const full = getMoreLabel(items, activeTab, overflowLabel);

  return short && full !== getMoreLabel(items, activeTab, overflowLabel, true)
    ? full?.toString()
    : undefined;
};

/** A badge's width as a tab (or a segment) draws it: its text one size down, and its padding. */
export const getBadgeLength = (
  badge: IReqoreButtonProps['badge'],
  tabsSize: TSizes = 'normal',
  theme?: IReqoreTheme
) => {
  if (!badge) {
    return 0;
  }

  if (isArray(badge)) {
    return badge.reduce((len, b) => len + getBadgeLength(b, undefined, theme), 0);
  }

  if (isObject(badge)) {
    return (
      getLabelLength(badge, undefined, getOneLessSize(tabsSize), theme) +
      PADDING_FROM_SIZE[tabsSize]
    );
  }

  return (
    calculateStringSizeInPixels(
      badge.toString(),
      getControlTextSize(theme, getOneLessSize(tabsSize))
    ) + PADDING_FROM_SIZE[tabsSize]
  );
};

export const getLabelLength = (
  item: IReqoreBreadcrumbItem | IReqoreTabsListItem | IReqoreTabsListItem[] | IReqoreTagProps,
  activeTab?: string | number,
  tabsSize: TSizes = 'normal',
  /** The theme whose `typeScale` the labels render at; Reqore's own scale without one. */
  theme?: IReqoreTheme,
  /** The "More" tab's label (`overflowLabel`), so a folded group is reckoned at the width it is drawn. */
  overflowLabel?: TReqoreTabsOverflowLabel,
  shortOverflow = false
) => {
  if (!item) {
    return 0;
  }

  const label: string | number = isArray(item)
    ? getMoreLabel(item, activeTab, overflowLabel, shortOverflow)
    : item.label;
  const icon: number =
    isArray(item) || item.icon ? ICON_FROM_SIZE[tabsSize] + PADDING_FROM_SIZE[tabsSize] : 0;
  const rightIcon = (item as IReqoreTagProps).rightIcon
    ? ICON_FROM_SIZE[tabsSize] + PADDING_FROM_SIZE[tabsSize]
    : 0;
  const closeIconSize =
    isArray(item) ||
    !(item as IReqoreTabsListItem).onCloseClick ||
    !(item as IReqoreTagProps).onRemoveClick
      ? 0
      : ICON_FROM_SIZE[tabsSize] * 2;
  const badgeLength = isArray(item)
    ? 0
    : getBadgeLength((item as IReqoreTabsListItem).badge, tabsSize, theme);
  const descriptionLength = isArray(item)
    ? 0
    : calculateStringSizeInPixels(
        (item as IReqoreBreadcrumbItem | IReqoreTabsListItem)?.description?.toString(),
        getControlTextSize(theme, getOneLessSize(tabsSize))
      );

  const topLabelLength =
    calculateStringSizeInPixels(
      label?.toString(),
      getControlTextSize(theme, tabsSize),
      (item as IReqoreBreadcrumbItem).effect?.spaced
    ) +
    icon +
    rightIcon +
    closeIconSize +
    badgeLength;

  const maxWidth = isArray(item)
    ? 0
    : (item as IReqoreButtonProps)?.maxWidth
    ? parseInt((item as IReqoreButtonProps).maxWidth, 10)
    : 0;

  return maxWidth || Math.max(topLabelLength, descriptionLength);
};

/**
 * This function returns the total width or height of the tabs.
 * @param items the items that will be rendered in the tabs
 * @param type the type of calculation, either width or height
 * @param activeTab the currently active tab
 * @param tabsSize the size of the tabs
 * @returns the total width or height of the tabs
 */
/** A tab's width as it was last drawn, by `measuredTabKey`. */
export type TReqoreTabsMeasuredWidths = Record<string, number>;

/** The most widths kept: a strip's counts can change for as long as its page is open. */
const MAX_KEPT_WIDTHS = 200;

/**
 * The key a drawn width is kept under: the fold by the label it shows, a tab by all it draws that
 * decides its width. A tab whose name or count changed while it was folded is so not measured.
 */
export const measuredTabKey = (
  item: IReqoreTabsListItem | IReqoreTabsListItem[],
  activeTab?: string | number,
  overflowLabel?: TReqoreTabsOverflowLabel,
  shortOverflow = false
): string =>
  isArray(item)
    ? `__more__:${getMoreLabel(item, activeTab, overflowLabel, shortOverflow)}`
    : [
        'tab',
        item.id,
        item.label ?? '',
        item.description ?? '',
        item.icon ?? '',
        item.rightIcon ?? '',
        item.onCloseClick && !item.disabled ? 'close' : '',
        badgeWidthKey(item.badge),
      ].join('|');

/** The key of a tab's last drawn width, whatever it held then. */
const lastWidthKey = ({ id }: IReqoreTabsListItem) => `last:${id}`;

export const getTabsLength = (
  items: (IReqoreTabsListItem | IReqoreTabsListItem[])[],
  type: 'width' | 'height' = 'width',
  activeTab?: string | number,
  tabsSize?: TSizes,
  theme?: IReqoreTheme,
  overflowLabel?: TReqoreTabsOverflowLabel,
  /** Each tab's width as it was last drawn (`measuredTabKey`), used in place of the estimate. */
  measured?: TReqoreTabsMeasuredWidths,
  shortOverflow = false,
  /** The fold's menu is open: the row stays as it is, on the last width of each tab. */
  foldOpen = false
): number =>
  items.reduce((len, item, index) => {
    if (type === 'height') {
      const rows =
        getLabelLength(item, activeTab, tabsSize, theme, overflowLabel, shortOverflow) / 4 || 1;

      return len + rows * 15 + 10;
    }

    // A drawn tab is its own width and the gap before it: the strip's gap sits only between tabs.
    const known = measured?.[measuredTabKey(item, activeTab, overflowLabel, shortOverflow)];
    if (measured && known === undefined && isArray(item) && !foldOpen) {
      // A fold label never drawn costs nothing, so the row that wants it is drawn with it and
      // measured before the paint: an estimate too wide would refuse it for good.
      return len;
    }
    const drawn = known || (foldOpen && !isArray(item) && measured?.[lastWidthKey(item)]);
    if (drawn) {
      return len + drawn + (index ? GAP_FROM_SIZE[tabsSize] : 0);
    }

    const labelLength: number =
      PADDING_FROM_SIZE[tabsSize] +
      GAP_FROM_SIZE[tabsSize] +
      getLabelLength(item, activeTab, tabsSize, theme, overflowLabel, shortOverflow);

    return len + labelLength;
  }, 0);

const getTransformedItems = (
  items: (IReqoreTabsListItem | IReqoreTabsListItem[])[],
  size: number,
  type: 'width' | 'height' = 'width',
  activeTab?: string | number,
  tabsSize?: TSizes,
  theme?: IReqoreTheme,
  overflowLabel?: TReqoreTabsOverflowLabel,
  measured?: TReqoreTabsMeasuredWidths,
  foldOpen = false
): { arranged: (IReqoreTabsListItem | IReqoreTabsListItem[])[]; short: boolean } => {
  if (!size) {
    return { arranged: items, short: false };
  }

  // the open tab and one whose count needs attention fold last; a function label shortens
  return foldToFitWithLabel(
    items as IReqoreTabsListItem[],
    (arranged, short) =>
      getTabsLength(
        arranged, type, activeTab, tabsSize, theme, overflowLabel, measured, short, foldOpen
      ) > size,
    (tab) => tab.id === activeTab || badgeNeedsAttention(tab.badge),
    typeof overflowLabel === 'function'
  );
};

type TReqoreTabListItemRendererProps = Pick<
  IReqoreTabListItemProps,
  | 'customTheme'
  | 'fill'
  | 'size'
  | 'flat'
  | 'padded'
  | 'activeIntent'
  | 'activeTabMarker'
  | 'activeTabMarkerColor'
  | 'wrapTabNames'
  | 'loadingIconType'
  | 'useReactTransition'
  | 'vertical'
> & {
  item: IReqoreTabsListItem;
  active: IReqoreTabListItemProps['active'];
  onTabChange?: (tabId: string | number) => any;
};

/**
 * Renders a single (non-overflow) tab. Its click / close handlers are memoised
 * with `useCallback` so they keep a stable identity across renders — passing an
 * inline arrow straight to the memoised `ReqoreTabsListItem` would allocate a
 * new function every render and defeat its memoisation. Hooks can't run inside
 * the `.map()` in the list, hence a dedicated component per row.
 */
const ReqoreTabListItemRenderer = ({
  item,
  active,
  onTabChange,
  // Pulled out of `itemProps` so it can be applied AFTER `{...item}` below —
  // the tab-strip orientation is owned by the parent and must win over any
  // stray `vertical` on the item, matching the pre-refactor prop order.
  vertical,
  ...itemProps
}: TReqoreTabListItemRendererProps) => {
  const handleClick = useCallback(
    (event: React.MouseEvent<any>) => {
      if (!item.disabled) {
        onTabChange?.(item.id);

        if (item.props?.onClick) {
          item.props.onClick(event);
        }
      }
    },
    [item, onTabChange]
  );

  const handleCloseClick = useCallback(() => {
    item.onCloseClick?.(item.id);
  }, [item]);

  return (
    <ReqoreTabsListItem
      {...itemProps}
      {...item}
      vertical={vertical}
      active={active}
      onClick={handleClick}
      onCloseClick={item.onCloseClick ? handleCloseClick : undefined}
    />
  );
};

const ReqoreTabsList = ({
  tabs,
  sharedRow,
  onTabChange,
  activeTab,
  _testWidth,
  fill,
  vertical,
  activeTabIntent,
  activeTabMarker,
  activeTabMarkerColor,
  customTheme,
  wrapTabNames,
  flat,
  size,
  intent,
  padded,
  loadingIconType,
  useReactTransition,
  overflowMenuProps,
  overflowPopoverProps,
  overflowLabel,
  overflow,
  listRef: hostListRef,
  ...rest
}: IReqoreTabsListProps) => {
  const [measureRef, { width }] = useMeasuredSize<HTMLDivElement>();
  const listRef = useRef<HTMLDivElement | null>(null);
  // the list, handed to the host's `listRef` in the commit that draws it
  const { setRef: handToHost } = useCombinedRefs<HTMLDivElement>(hostListRef);
  const setListRef = useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      measureRef(node);
      handToHost(node);
    },
    [measureRef, handToHost]
  );
  // a row that wraps folds nothing: every tab is drawn, on as many lines as it takes
  const wraps = overflow === 'wrap' && !vertical;
  /* Each tab's width as drawn: the strip folds on these rather than on an estimate of the
     label, which can be a few pixels short (a count badge, a font) and let the last tab
     run past the strip, or too wide and keep it folded for good. Tabs that stretch (`fill`) or
     wrap their names are not drawn at their own width, so they keep the estimate. */
  const foldsOnDrawnWidths = !vertical && !wraps && !fill && !wrapTabNames && !_testWidth;
  const measuredWidths = useRef<TReqoreTabsMeasuredWidths>({});
  const [measuredVersion, setMeasuredVersion] = useState(0);
  const [foldOpen, setFoldOpen] = useState(false);
  const theme = useReqoreTheme('main', customTheme, intent);
  const activeTabData = tabs.find((tab) => tab.id === activeTab);
  const currentTabColor: TReqoreHexColor =
    activeTabIntent || activeTabData?.intent
      ? theme.intents[activeTabIntent || activeTabData.intent]
      : getNthGradientColor(theme, getPrimaryGradient(activeTabData?.effect?.gradient)?.colors) ||
        getColorFromMaybeString(theme, activeTabData?.customTheme?.main || theme.main);

  const filteredItems = tabs.filter((item) => item.show !== false);
  const { arranged: transformedItems, short: shortOverflow } = useMemo(
    () =>
      vertical || wraps
        ? { arranged: filteredItems, short: false }
        : getTransformedItems(
            filteredItems,
            _testWidth || width,
            'width',
            activeTab,
            size,
            theme,
            overflowLabel,
            foldsOnDrawnWidths ? measuredWidths.current : undefined,
            foldOpen
          ),
    // `measuredVersion` stands for `measuredWidths`, a ref: a tab drawn at a new width.
    [
      filteredItems,
      _testWidth,
      width,
      vertical,
      wraps,
      activeTab,
      size,
      theme,
      overflowLabel,
      foldsOnDrawnWidths,
      measuredVersion,
      foldOpen,
    ]
  );

  // A tab folded on an estimate is drawn after the others, before the fold, for the one pass that
  // measures it, before the paint. An open menu keeps the row it was opened from.
  const folded = transformedItems.find((item): item is IReqoreTabsListItem[] => isArray(item));
  const unmeasured =
    folded && foldsOnDrawnWidths && !foldOpen
      ? folded.filter((item) => measuredWidths.current[measuredTabKey(item)] === undefined)
      : [];
  const drawnItems = unmeasured.length
    ? [...transformedItems.slice(0, -1), ...unmeasured, folded]
    : transformedItems;

  // Remember each drawn tab's width (and the fold's), and fold again when one changed.
  useLayoutEffect(() => {
    const list = listRef.current;
    // a hidden strip has no widths, and folds nothing
    if (!foldsOnDrawnWidths || !list?.clientWidth) return;
    const drawn = Array.from(list.children) as HTMLElement[];
    // one drawn element per item, in order; anything else and the widths can't be matched
    if (drawn.length !== drawnItems.length) return;
    // the strip's own px: a modal scaling in draws it smaller than it is
    const scale = getLayoutScale(list);
    const last = measuredWidths.current;
    const widths: TReqoreTabsMeasuredWidths = {};
    const lastWidths: TReqoreTabsMeasuredWidths = {};
    drawnItems.forEach((item, index) => {
      const drawnWidth = drawn[index].getBoundingClientRect().width / scale || 0;
      widths[measuredTabKey(item, activeTab, overflowLabel, shortOverflow)] = drawnWidth;
      if (!isArray(item)) lastWidths[lastWidthKey(item)] = drawnWidth;
    });
    const keys = Object.keys(widths);
    if (!keys.some((key) => !(Math.abs(last[key] - widths[key]) <= 0.5))) return;
    // Drawn at another width with the same content (another size, a font that loaded, a strip that
    // was scaled to nothing): the widths of what is folded are out of date too, and measured again.
    const outOfDate = keys.some((key) => Math.abs(last[key] - widths[key]) >= 1);
    let kept = outOfDate ? {} : last;
    if (Object.keys(kept).length > MAX_KEPT_WIDTHS) {
      const current = new Set(filteredItems.flatMap((tab) => [measuredTabKey(tab), lastWidthKey(tab)]));
      kept = pickBy(kept, (_width, key) => current.has(key) || key.startsWith('__more__'));
    }
    measuredWidths.current = { ...kept, ...lastWidths, ...widths };
    setMeasuredVersion((version) => version + 1);
  });

  // Size the two flex items from their unfolded tabs. A folded strip must still
  // request the room its hidden labels need when the container grows again.
  const rowBasis = sharedRow
    ? Math.ceil(
        getTabsLength(
          filteredItems,
          'width',
          activeTab,
          size,
          theme,
          overflowLabel,
          foldsOnDrawnWidths ? measuredWidths.current : undefined
        )
      ) + (padded ? 2 * PADDING_FROM_SIZE[size] : 0)
    : undefined;

  return (
    <ReqoreThemeProvider theme={theme} customTheme={customTheme}>
      <StyledReqoreTabsList
        {...rest}
        style={sharedRow ? { ...rest.style, flex: `1 1 ${rowBasis}px`, minWidth: 0 } : rest.style}
        size={size}
        fill={fill}
        vertical={vertical}
        className={`${rest.className || ''} reqore-tabs-list`}
        ref={setListRef}
        flat={flat}
        activeTabMarker={activeTabMarker}
        theme={theme}
        currentTabColor={currentTabColor}
        $wraps={wraps}
      >
        {drawnItems.map((item: IReqoreTabsListItem | IReqoreTabsListItem[], index: number) =>
          isArray(item) ? (
            // one key wherever it stands: its menu stays open when a tab beside it folds
            <React.Fragment key='showMore'>
              <ReqorePopover
                component={ReqoreTabsListItem}
                componentProps={
                  {
                    icon: 'ArrowDownSLine',
                    id: 'showMore',
                    label: getMoreLabel(item, activeTab, overflowLabel, shortOverflow),
                    // in its short form ("+4") the fold keeps its label in full as its name
                    'aria-label': getFoldName(item, activeTab, overflowLabel, shortOverflow),
                    active: !!isTabHidden(item, activeTab),
                    activeIntent: activeTabIntent,
                    intent: !!isTabHidden(item, activeTab) ? activeTabData?.intent : undefined,
                    effect: !!isTabHidden(item, activeTab) ? activeTabData?.effect : undefined,
                    customTheme: !!isTabHidden(item, activeTab)
                      ? activeTabData?.customTheme
                      : theme,
                    vertical,
                    flat,
                    size,
                    padded,
                    // The fold carries the active tab when that tab is hidden, so it is
                    // marked the way every tab is. Without these it fell back to the
                    // button's filled active state: a grey box among underlined tabs.
                    activeTabMarker,
                    activeTabMarkerColor,
                    className: 'reqore-tabs-list-item-menu',
                  } as IReqoreTabListItemProps
                }
                closeOnOutsideClick
                isReqoreComponent
                noWrapper
                handler='hoverStay'
                // the hidden tabs' only way in: a tap opens it too
                opensOnTap
                {...overflowPopoverProps}
                onToggleChange={(isOpen, popoverData) => {
                  setFoldOpen(isOpen);
                  overflowPopoverProps?.onToggleChange?.(isOpen, popoverData);
                }}
                content={
                  <ReqoreMenu
                    customTheme={theme}
                    maxHeight={DEFAULT_TABS_OVERFLOW_MENU_MAX_HEIGHT}
                    {...overflowMenuProps}
                  >
                    {item.map(
                      ({
                        icon,
                        label,
                        as,
                        tooltip,
                        props,
                        disabled,
                        id,
                        onCloseClick,
                        intent,
                        activeIntent,
                        closeIcon,
                        ...rest
                      }) => (
                        <ReqoreMenuItem
                          {...({
                            ...props,
                            icon,
                            as,
                            intent: activeTab === id ? activeIntent || intent : intent,
                            disabled,
                            rightAction: onCloseClick
                              ? {
                                  disabled,
                                  icon: closeIcon || 'CloseLine',
                                  onClick: (_itemId, _event, closePopover) => {
                                    onCloseClick(id);
                                    closePopover?.();
                                  },
                                }
                              : undefined,
                            selected: activeTab === id,
                            onClick: (event: React.MouseEvent<any>, _itemId, closePopover) => {
                              if (!disabled) {
                                onTabChange?.(id);
                                closePopover?.();

                                if (props?.onClick) {
                                  props.onClick(event);
                                }
                              }
                            },
                          } as IReqoreMenuItemProps)}
                          tooltip={tooltip}
                          {...rest}
                          key={index + label?.toString()}
                        >
                          {label}
                        </ReqoreMenuItem>
                      )
                    )}
                  </ReqoreMenu>
                }
              />
            </React.Fragment>
          ) : (
            <React.Fragment key={index}>
              <ReqoreTabListItemRenderer
                item={item}
                active={activeTab === item.id || item.props?.active}
                onTabChange={onTabChange}
                customTheme={theme}
                fill={fill}
                size={size}
                flat={flat}
                padded={padded}
                activeIntent={activeTabIntent}
                activeTabMarker={activeTabMarker}
                activeTabMarkerColor={activeTabMarkerColor}
                wrapTabNames={wrapTabNames}
                loadingIconType={loadingIconType}
                useReactTransition={useReactTransition}
                vertical={vertical}
              />
            </React.Fragment>
          )
        )}
      </StyledReqoreTabsList>
    </ReqoreThemeProvider>
  );
};

export default ReqoreTabsList;
