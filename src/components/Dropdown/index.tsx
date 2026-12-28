import { TReqoreFilterRanking } from '../../helpers/search';
import { size } from 'lodash';
import React, { forwardRef, memo, useCallback, useMemo, useState } from 'react';
import { ReqorePanel, ReqorePopover } from '../..';
import { TReqorePaginationType } from '../../constants/paging';
import { IReqoreCustomTheme, TReqoreIntent } from '../../constants/theme';
import { IReqoreIconName } from '../../types/icons';
import ReqoreButton, { IReqoreButtonProps } from '../Button';
import { IReqoreInputProps } from '../Input';
import { IReqorePanelProps } from '../Panel';
import { IPopoverOptions } from '../Popover';
import ReqoreTextarea from '../Textarea';
import ReqoreDropdownList, {
  IReqoreDropdownItem,
  IReqoreDropdownListProps,
  TDropdownItemOnClick,
} from './list';

export interface IReqoreDropdownProps
  extends Partial<Omit<IPopoverOptions, 'openOnMount' | 'targetElement' | 'wrapperProps'>> {
  items?: IReqoreDropdownItem[];
  multiSelect?: boolean;
  buttonStyle?: React.CSSProperties;
  listStyle?: React.CSSProperties;
  /** The list's items as rows in one card (`IReqoreDropdownListProps.asRows`). */
  listAsRows?: boolean;
  component?: any;
  filterable?: boolean;
  onFilterChange?: (query: string) => void;
  /** See `IReqoreDropdownListProps.filterRanking`. */
  filterRanking?: TReqoreFilterRanking;
  filter?: string | number;
  /**
   * The name of the back button an opened level of a nested list shows (its tooltip and accessible
   * name: the button is an arrow alone). Defaults to `'Back'`.
   */
  backLabel?: string;
  filterPlaceholder?: string;
  /**
   * Builder for the filter input's placeholder when `filterPlaceholder` is
   * not provided. Receives the filterable-item count and returns the
   * placeholder string. Defaults to
   * ``(count) => `Search ${count} items...` ``. Override to translate.
   */
  filterPlaceholderBuilder?: (count: number) => string;
  /**
   * Message rendered inside the list when a filter query yields no matches.
   * Defaults to `'No items found'`. Override to translate.
   */
  noItemsFoundText?: string;
  label?: any;
  children?: any;
  listWidth?: string;
  listHeight?: string;
  icon?: IReqoreIconName;
  rightIcon?: IReqoreIconName;
  caretPosition?: 'left' | 'right';
  isDefaultOpen?: boolean;
  onItemSelect?: TDropdownItemOnClick;
  style?: React.CSSProperties;
  inputProps?: IReqoreInputProps;
  wrapperProps?: IReqorePanelProps;
  scrollToSelected?: boolean;
  paging?: TReqorePaginationType<IReqoreDropdownItem>;
  customElements?: React.ReactNode[];
  /**
   * Where `customElements` sit: `'start'` (the default, unchanged) above the search and the items,
   * `'end'` after the items. A row action menu whose custom elements are secondary (an
   * enable / disable toggle) puts them last, so the actions people reach for come first.
   */
  customElementsPosition?: 'start' | 'end';
  listCustomTheme?: IReqoreCustomTheme;
  listIntent?: TReqoreIntent;
  showCaret?: boolean;
  // Whether the button should be shown as read-only when there are no items instead of disabled
  readOnlyOnEmpty?: boolean;
  // Whether keyboard navigation is enabled (arrow keys, enter, etc.)
  keyboardNavigation?: boolean;
  /** Callback that receives keyboard controls, allowing external components
   *  (e.g., a text input) to forward arrow/enter key events to the dropdown list.
   *  This enables the aria-activedescendant pattern where focus stays on the input
   *  while arrow keys navigate the dropdown. */
  passKeyHandler?: IReqoreDropdownListProps['passKeyHandler'];
  /** Unique ID for the dropdown list, used for aria-activedescendant support.
   *  When set, each dropdown item gets an id of `${listId}-option-${index}`. */
  listId?: string;

  popoverId?: string;
}

const ReqoreDropdownListWrapper = memo(
  ({
    wrapperProps,
    selectedItems,
    onSelectedItemsChange,
    _onNavigateToLevel,
    ...rest
  }: IReqoreDropdownListProps & {
    wrapperProps?: IReqoreDropdownProps['wrapperProps'];
    selectedItems?: Array<IReqoreDropdownItem | undefined>;
    onSelectedItemsChange?: (items: Array<IReqoreDropdownItem | undefined>) => void;
  }) => {
    return (
      <ReqorePanel
        size='small'
        customTheme={rest.customTheme}
        intent={rest.intent}
        {...wrapperProps}
        /* Its body lays the list out as a column, so a list held to a short popover's cap gives its rows
           the room left under its search and tags, and only the rows scroll. */
        contentStyle={{ display: 'flex', flexDirection: 'column', ...wrapperProps?.contentStyle }}
      >
        <ReqoreDropdownList
          {...rest}
          selectedItems={selectedItems}
          onSelectedItemsChange={onSelectedItemsChange}
          _onNavigateToLevel={_onNavigateToLevel}
        />
      </ReqorePanel>
    );
  }
);

function ReqoreDropdown<T = IReqoreButtonProps>({
  items,
  component,
  label,
  children,
  multiSelect,
  buttonStyle,
  listStyle,
  listAsRows,
  handler,
  placement,
  filterable,
  filterRanking,
  onFilterChange,
  filterPlaceholder,
  filterPlaceholderBuilder,
  backLabel,
  noItemsFoundText,
  filter,
  icon,
  rightIcon,
  caretPosition = 'left',
  isDefaultOpen = false,
  onItemSelect,
  closeOnOutsideClick,
  closeOnInsideClick,
  closeOnTargetClick,
  blur,
  closeOnAnyClick,
  delay,
  maxHeight,
  maxWidth,
  minWidth,
  noArrow = true,
  transparent,
  useTargetWidth,
  listWidth,
  listHeight,
  passPopoverData,
  inputProps,
  scrollToSelected,
  paging,
  show,
  onToggleChange,
  customElements,
  customElementsPosition,
  wrapperProps,
  listCustomTheme,
  listIntent,
  showCaret = true,
  readOnlyOnEmpty,
  keyboardNavigation = true,
  passKeyHandler,
  listId,
  onBeforeClose,
  onBeforeOpen,
  keepPlacement,
  popoverId,
  offsetX,
  offsetY,
  ...rest
}: IReqoreDropdownProps & T, ref: React.ForwardedRef<HTMLElement>) {
  // Track the selected item at each navigation level
  // selectedItems[0] is the root level item, selectedItems[1] is the first submenu item, etc.
  const [selectedItems, setSelectedItems] = useState<Array<IReqoreDropdownItem | undefined>>([]);

  /* The caret of a dropdown opened from a control. A text area is a field to write in: a caret at its
     leading edge reads as the field's own icon, so it draws one only where the caller names it. */
  const caret: IReqoreIconName | undefined =
    icon || (showCaret && (component as unknown) !== ReqoreTextarea ? 'ArrowDownSFill' : undefined);

  const componentProps = useMemo(
    () =>
      ({
        ...rest,
        icon: caretPosition === 'left' ? caret : rightIcon,
        rightIcon: caretPosition === 'right' ? caret : rightIcon,
        style: buttonStyle || rest.style,
        // `customElements` render in the list alongside `items` (see
        // `popoverContent` below), so a dropdown that has them is interactive
        // even with no `items` — it must not disable/readonly itself as empty.
        disabled:
          (!size(items) && !size(customElements) && !readOnlyOnEmpty) || (rest as any).disabled,
        readOnly:
          (!size(items) && !size(customElements) && readOnlyOnEmpty) || (rest as any).readOnly,
        className: `${(rest as any)?.className || ''} reqore-dropdown-control`,
        transparent,
      } as T),
    [items, customElements, caret, rightIcon, buttonStyle, caretPosition, rest]
  );

  // Handle navigation to a specific submenu level via breadcrumb click
  const handleNavigateToLevel = useCallback((level: number) => {
    // Trim to requested level and explicitly clear the slot to prevent auto-entering
    // a submenu when there's a single item at that level (breadcrumb click).
    setSelectedItems((prev) => {
      const next = prev.slice(0, level + 1);
      next[level] = undefined;
      return next;
    });
  }, []);

  // Reset selection when the dropdown closes so auto-enter works again on next open
  const handleToggleChange = useCallback(
    (isOpen: boolean, data?: any) => {
      if (!isOpen && selectedItems.length) {
        setSelectedItems([]);
      }

      onToggleChange?.(isOpen, data);
    },
    [onToggleChange, selectedItems.length]
  );

  const popoverContent = useMemo(() => {
    return size(items) || size(customElements) ? (
      <ReqoreDropdownListWrapper
        multiSelect={multiSelect}
        listStyle={listStyle}
        asRows={listAsRows}
        width={useTargetWidth ? '100%' : listWidth}
        height={listHeight}
        items={items || []}
        filterable={filterable}
        filterRanking={filterRanking}
        onItemSelect={onItemSelect}
        inputProps={inputProps}
        scrollToSelected={scrollToSelected}
        paging={paging}
        onFilterChange={onFilterChange}
        filterPlaceholder={filterPlaceholder}
        filterPlaceholderBuilder={filterPlaceholderBuilder}
        backLabel={backLabel}
        noItemsFoundText={noItemsFoundText}
        filter={filter}
        customElements={customElements}
        customElementsPosition={customElementsPosition}
        wrapperProps={wrapperProps}
        customTheme={listCustomTheme}
        intent={listIntent}
        keyboardNavigation={keyboardNavigation}
        passKeyHandler={passKeyHandler}
        listId={listId}
        _onNavigateToLevel={handleNavigateToLevel}
        selectedItems={selectedItems}
        onSelectedItemsChange={setSelectedItems}
      />
    ) : undefined;
  }, [
    items,
    filter,
    onFilterChange,
    onItemSelect,
    customElements,
    customElementsPosition,
    selectedItems,
    handleNavigateToLevel,
    listAsRows,
  ]);

  return (
    <ReqorePopover
      ref={ref}
      closeOnOutsideClick={closeOnOutsideClick}
      closeOnInsideClick={closeOnInsideClick ?? false}
      closeOnTargetClick={closeOnTargetClick}
      blur={blur}
      closeOnAnyClick={closeOnAnyClick}
      delay={delay}
      maxHeight={maxHeight}
      maxWidth={maxWidth}
      minWidth={minWidth}
      noArrow={noArrow}
      transparent={transparent}
      useTargetWidth={useTargetWidth}
      component={component || ReqoreButton}
      componentProps={componentProps}
      isReqoreComponent
      noWrapper
      placement={placement || 'bottom-start'}
      handler={handler || 'click'}
      // a list is a way in: a hover dropdown opens at a tap too
      opensOnTap
      openOnMount={isDefaultOpen}
      content={popoverContent}
      passPopoverData={passPopoverData}
      show={show}
      onToggleChange={handleToggleChange}
      onBeforeClose={onBeforeClose}
      onBeforeOpen={onBeforeOpen}
      keepPlacement={keepPlacement}
      id={popoverId}
      offsetX={offsetX}
      offsetY={offsetY}
    >
      {children || label}
    </ReqorePopover>
  );
}

// forwardRef() and memo() erase the generic signature, so restore it for callers; the double
// cast is required because the wrapped and generic types don't overlap.
export default memo(forwardRef(ReqoreDropdown as any)) as unknown as <T = IReqoreButtonProps>(
  props: IReqoreDropdownProps & T & React.RefAttributes<HTMLElement>
) => JSX.Element;
