import { createPortal } from 'react-dom';
import React, {
  createContext,
  ReactElement,
  useCallback,
  useContext,
  useDeferredValue,
  useState,
} from 'react';
import { useUpdateEffect } from 'react-use';
import { css } from 'styled-components';
import { ReqoreErrorBoundary } from '../..';
import { TSizes } from '../../constants/sizes';
import { IReqoreCustomTheme, TReqoreIntent } from '../../constants/theme';
import styled, { omitStyleProps } from '../../helpers/styled';
import { IReqoreComponent, IWithReqoreLoading } from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { IReqoreButtonProps } from '../Button';
import { TReqoreEffectColor } from '../Effect';
import { IReqoreMenuProps } from '../Menu';
import { IReqorePopoverProps } from '../Popover';
import { TReqoreTabsContentPadding } from './content';
import ReqoreTabsList, { TReqoreTabsOverflowLabel } from './list';

export type TReqoreTabsActiveMarker = 'fill' | 'line';

export interface IReqoreTabsListItem extends Omit<IReqoreButtonProps, 'id'> {
  label?: string | number;
  as?: any;
  id: string | number;
  props?: Record<string, any>;
  onClick?: (event: any) => any;
  onCloseClick?: (id: string | number) => any;
  activeIntent?: TReqoreIntent;
  closeIcon?: IReqoreIconName;
  /**
   * The name of the tab's close button (its tooltip and accessible name: the button is an icon
   * alone). Defaults to `'Close <label>'`, or `'Close'` for a tab whose label is not text.
   */
  closeLabel?: string;
  loadingIconType?: IWithReqoreLoading['loadingIconType'];
  show?: boolean;
}

export interface IReqoreTabsProps extends IReqoreComponent, React.HTMLAttributes<HTMLDivElement> {
  tabs: IReqoreTabsListItem[];
  activeTab?: string | number;
  onTabChange?: (tabId: string | number) => any;
  children?: ReactElement<any>[] | ReactElement<any>;
  fill?: boolean;
  fillParent?: boolean;
  vertical?: boolean;
  activeTabIntent?: TReqoreIntent;
  /**
   * How the active tab is marked. `fill` (the default) tints the whole tab, the
   * way Reqore tabs have always looked. `line` leaves the tab transparent and
   * draws a bar along the list's edge instead — the quieter "underline" tab
   * treatment, for dense surfaces where a filled tab would shout.
   */
  activeTabMarker?: TReqoreTabsActiveMarker;
  /**
   * Colour of the `line` marker. Defaults to the active intent's colour, and
   * failing that the tab's own text colour — set this when the bar should carry
   * an accent the label doesn't, which is the usual underline-tab treatment.
   */
  activeTabMarkerColor?: TReqoreEffectColor;
  padded?: boolean;
  tabsPadding?: TReqoreTabsContentPadding;
  wrapTabNames?: boolean;
  flat?: boolean;
  size?: TSizes;
  width?: string;
  customTheme?: IReqoreCustomTheme;
  intent?: TReqoreIntent;
  unMountOnTabChange?: boolean;
  loadingIconType?: IWithReqoreLoading['loadingIconType'];
  /**
   * The row marks a clicked tab at once, and the content follows at a low priority
   * (`useDeferredValue`): a tab whose content is slow, or waits for its data, keeps the content
   * it replaces on screen, dimmed and `aria-busy`, until its own is ready, and never holds the
   * row. `false` draws the content in the same update as the row, so a slow tab holds the page
   * until it is drawn. Default `true`.
   */
  useReactTransition?: boolean;
  /**
   * Props forwarded to the `ReqoreMenu` that hosts tabs which overflowed into
   * the `More` popover. Use this to override the viewport-safe default
   * `maxHeight`, add a `width`, tweak `size`, etc. Overrides the built-in
   * defaults when the same key is supplied. `children` is omitted because the
   * overflow menu content is always generated from `tabs`.
   */
  overflowMenuProps?: Partial<Omit<IReqoreMenuProps, 'children'>>;
  /**
   * Props forwarded to the `ReqorePopover` that wraps the overflow `More`
   * menu. Use this to change `placement`, `handler`, `maxHeight`, etc. The
   * structural props are omitted (`content`, `component`, `componentProps`)
   * because the popover always renders the menu generated from `tabs`.
   */
  overflowPopoverProps?: Partial<Omit<IReqorePopoverProps, 'content' | 'component' | 'componentProps'>>;
  /**
   * Label shown on the "More" overflow tab when some tabs don't fit. Defaults
   * to `'More'`. Override to translate (e.g. `'Plus'`, `'Mehr'`). Only applies
   * when the currently active tab is visible in the strip — an overflowed
   * active tab keeps showing its own label so the user can see which tab is
   * selected.
   *
   * A function is given the tabs folded into the menu and names them, so the tab says
   * what it holds rather than a bare "More". The strip folds against the width of the
   * label it returns, so keep it short (a count, or the first tab and a count): a label
   * listing every folded tab is as wide as they are and makes no room.
   */
  overflowLabel?: TReqoreTabsOverflowLabel;
  /**
   * What the row does with tabs that do not fit on its line. `'menu'` (the default): they fold into
   * a "More" tab, as before. `'wrap'`: none is folded; the row wraps onto more lines, and a tab wider
   * than the row shrinks to it, its label cut by an ellipsis (or wrapped, with `wrapTabNames`). A
   * vertical list has no line to run out of and ignores it.
   */
  overflow?: 'menu' | 'wrap';
  /**
   * The tab list (`.reqore-tabs-list`), for a host that measures it or brings a tab's content into
   * view below it. `null` while the list is not drawn (`hideTabsList`).
   */
  listRef?: React.Ref<HTMLDivElement>;
  /**
   * When true the tab strip is not rendered at all — the tabs component
   * behaves as a bare content switcher driven only by `activeTab`. Use this
   * for preview / read-only surfaces that reuse a full ReqoreTabs
   * configuration (with all its tab metadata and validation intents) but
   * want to display only one tab's content without the user-facing
   * navigation chrome. Consumers previously reached the same effect by
   * `display: none` on the `.reqore-tabs-list` selector — that violated
   * Reqore's "never hide built-in chrome via CSS" contract.
   */
  hideTabsList?: boolean;
  /**
   * Share a horizontal tab row. A `host` makes room at its trailing edge for a
   * `parent` list in the active panel. Only the list moves. The child retains
   * its panels, selection and overflow menu. Without a host it renders locally.
   */
  tabRow?: 'host' | 'parent';
  // Internal prop, ignore!
  _testWidth?: number;
}

const StyledTabs = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('width'),
})<Partial<IReqoreTabsProps>>`
  display: flex;
  ${({ vertical, fillParent, width }) => css`
    width: ${width ? `${width}px` : '100%'};
    height: ${fillParent ? '100%' : undefined};
    flex-flow: ${vertical ? 'row' : 'column'};
  `}
`;

const ParentTabRow = createContext<HTMLDivElement | null>(null);

const StyledTabRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  min-width: 0;
`;

const StyledSecondarySlot = styled.div`
  display: contents;

  > .reqore-tabs-list {
    justify-content: flex-end;
  }
`;

const ReqoreTabs = ({
  tabs,
  activeTab,
  children,
  className,
  onTabChange,
  fill,
  _testWidth,
  vertical,
  activeTabIntent,
  activeTabMarker = 'fill',
  activeTabMarkerColor,
  flat = true,
  size = 'normal',
  width,
  wrapTabNames,
  customTheme,
  intent,
  padded,
  tabsPadding,
  unMountOnTabChange = true,
  loadingIconType,
  useReactTransition = true,
  overflowMenuProps,
  overflowPopoverProps,
  overflowLabel,
  overflow,
  listRef,
  hideTabsList,
  tabRow,
  errorBoundaryOptions,
  ...rest
}: IReqoreTabsProps) => {
  const [_activeTab, setActiveTab] = useState<string | number>(activeTab || tabs[0].id);
  /* The row reads the tab just chosen; the content follows it at a low priority, so a slow tab's
     content keeps the one it replaces on screen until it is ready. Both a click and a controlled
     `activeTab` move the row at once: the click is no longer what waits. */
  const deferredTab = useDeferredValue(_activeTab);
  const shownTab = useReactTransition ? deferredTab : _activeTab;
  const waiting = shownTab !== _activeTab;

  useUpdateEffect(() => {
    if (activeTab || activeTab === 0) {
      setActiveTab(activeTab);

      if (onTabChange) {
        onTabChange(activeTab);
      }
    }
  }, [activeTab]);

  const handleTabChange = useCallback(
    (tabId: string | number) => {
      setActiveTab(tabId);

      if (onTabChange) {
        onTabChange(tabId);
      }
    },
    [onTabChange]
  );

  const parentRow = useContext(ParentTabRow);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const host = tabRow === 'host' && !vertical && !hideTabsList;
  const shareParent = tabRow === 'parent' && !vertical && parentRow;
  const list = hideTabsList ? null : (
    <ReqoreTabsList
      sharedRow={host || !!shareParent}
      tabs={tabs}
      padded={padded}
      flat={flat}
      fill={fill}
      size={size}
      width={width}
      vertical={vertical}
      _testWidth={_testWidth}
      activeTab={_activeTab}
      wrapTabNames={wrapTabNames}
      activeTabIntent={activeTabIntent}
      activeTabMarker={activeTabMarker}
      activeTabMarkerColor={activeTabMarkerColor}
      customTheme={customTheme}
      intent={intent}
      onTabChange={handleTabChange}
      loadingIconType={loadingIconType}
      useReactTransition={useReactTransition}
      overflowMenuProps={overflowMenuProps}
      overflowPopoverProps={overflowPopoverProps}
      overflowLabel={overflowLabel}
      overflow={overflow}
      listRef={listRef}
    />
  );

  return (
    <ReqoreErrorBoundary {...errorBoundaryOptions}>
      <StyledTabs
        {...rest}
        width={width}
        vertical={vertical}
        className={`${className || ''} reqore-tabs`}
      >
        {host ? (
          <StyledTabRow className='reqore-tabs-row'>
            {list}
            <StyledSecondarySlot className='reqore-tabs-secondary' ref={setSlot} />
          </StyledTabRow>
        ) : shareParent && list ? (
          createPortal(list, shareParent)
        ) : (
          list
        )}
        {React.Children.map(children, (child) =>
          child &&
          tabs.find((tab) => tab.id === child.props?.tabId)?.show !== false &&
          (child.props?.tabId === shownTab || !unMountOnTabChange) ? (
            <ParentTabRow.Provider
              key={child.props.tabId}
              value={host && child.props.tabId === shownTab ? slot : null}
            >
              {React.cloneElement(child, {
                padded: child.props?.padded || tabsPadding,
                style:
                  child.props.tabId === shownTab
                    ? child.props.style
                    : { ...(child.props.style || {}), display: 'none' },
                // the content on screen while the chosen tab's is on its way
                ...(waiting && child.props.tabId === shownTab ? { 'aria-busy': true } : {}),
              })}
            </ParentTabRow.Provider>
          ) : null
        )}
      </StyledTabs>
    </ReqoreErrorBoundary>
  );
};

export default ReqoreTabs;
