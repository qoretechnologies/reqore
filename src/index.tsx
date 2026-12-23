export { ReqoreAccordion } from './components/Accordion';
export {
  AVATAR_SIZE_FROM_SIZE,
  DEFAULT_AVATAR_ICON,
  getAvatarInitials,
  ReqoreAvatar,
} from './components/Avatar';
export type { IReqoreAvatarProps } from './components/Avatar';
export { AVATAR_GROUP_RING_PX, ReqoreAvatarGroup } from './components/AvatarGroup';
export type { IReqoreAvatarGroupProps } from './components/AvatarGroup';
export { default as ReqoreBreadcrumbs } from './components/Breadcrumbs';
export { default as ReqoreBreadcrumbsItem } from './components/Breadcrumbs/item';
export { ReqoreBubble, ReqoreBubbleGroup } from './components/Bubble';
export { default as ReqoreButton } from './components/Button';
export { ReqoreButtonRail } from './components/ButtonRail';
export type { IReqoreButtonRailProps } from './components/ButtonRail';
export { ReqoreCallout } from './components/Callout';
export { default as ReqoreCheckbox } from './components/Checkbox';
export {
  REQORE_COLLAPSE_DURATION_MS,
  REQORE_COLLAPSE_EASING,
  ReqoreCollapse,
  reqoreCollapseTransition,
} from './components/Collapse';
export type { IReqoreCollapseProps } from './components/Collapse';
export { ReqoreCollapsibleContent } from './components/CollapsibleContent';
export { ReqoreCollection } from './components/Collection';
export { ReqoreColumns } from './components/Columns';
export { ReqoreColumn } from './components/Columns/column';
export { ReqoreComment } from './components/Comment';
export { ReqoreCommentFeed } from './components/CommentFeed';
export { default as ReqoreContent } from './components/Content';
export { default as ReqoreControlGroup } from './components/ControlGroup';
export { default as ReqoreControlGroupItem } from './components/ControlGroup/item';
export type {
  IReqoreDataViewEmbedded,
  IReqoreDataViewEnvelope,
  IReqoreDataViewLabels,
  IReqoreDataViewProps,
} from './components/DataView';
export {
  DEFAULT_ENVELOPE as ReqoreDataViewDefaultEnvelope,
  REQORE_DATA_VIEW_DEFAULT_LABELS,
  ReqoreDataView,
  reqoreDataValueIntent,
  reqoreDataValueKind,
  reqoreCoerceValueToKind,
  reqoreDeleteAtPath,
  reqoreEnvelopeType,
  reqoreFormatScalar,
  reqoreHasStructuredValue,
  reqoreIsEnvelope,
  reqoreIsRecord,
  reqoreRenameKeyAtPath,
  reqoreSetAtPath,
  reqoreUnwrapEnvelope,
} from './components/DataView';
export * from './components/DatePicker';
export {
  DESCRIPTION_LIST_LABEL_COLUMN_VAR,
  ReqoreDescriptionList,
} from './components/DescriptionList';
export { ReqoreDrawer } from './components/Drawer';
/* The resize floors, published because a consumer has to be able to REASON
   about its own `minSize` / `minWidth` / `minHeight` against them — and because
   `COMPONENTS.md` names all three to consumers by name. */
export {
  DRAWER_MIN_SIZE,
  MODAL_MIN_HEIGHT,
  MODAL_MIN_WIDTH,
} from './components/Drawer';
/* The window size classes (Material 3's): the numbers, the media queries and the
   class of a width. Apps read these instead of writing a width of their own; the provider's
   `windowSizeClass`, `isMobile` and `isTablet` answer the same queries. The container rules
   below them are a component's own box, not the window. */
export {
  REQORE_BREAKPOINTS,
  REQORE_BREAKPOINT_EDGE_PX,
  getReqoreWindowSizeClass,
  reqoreMedia,
} from './constants/breakpoints';
export type { TReqoreBreakpoint, TReqoreWindowSizeClass } from './constants/breakpoints';
/* A media query answered live, safe to hydrate: with `reqoreMedia`, how an app asks a window
   size class the provider's flags do not name (`useReqoreMedia(reqoreMedia.from('extraLarge'))`). */
export { useReqoreMedia } from './hooks/useReqoreMedia';
export {
  NARROW_CONTAINER_BREAKPOINT_PX,
  SEVERITY_ROW_NARROW_BREAKPOINT_PX,
} from './hooks/useNarrowContainer';
/* The sheet decision behind `responsiveLayout`, published so a consumer that
   lays out AROUND a drawer (a docked bar, a page offset) can ask the same
   question Reqore does instead of re-deriving the breakpoint locally. */
export {
  DRAWER_RESPONSIVE_LAYOUT_DEFAULTS,
  DRAWER_SHEET_BREAKPOINT,
  drawerSheetBreakpointPx,
  resolveDrawerResponsiveLayout,
} from './components/Drawer';
export type {
  IReqoreDrawerResolvedResponsiveLayout,
  IReqoreDrawerResponsiveLayout,
  IReqoreDrawerResponsiveViewport,
  TReqoreDrawerResponsiveBreakpoint,
} from './components/Drawer';
export { ReqoreBackdrop } from './components/Drawer/backdrop';
export { default as ReqoreDropdown } from './components/Dropdown';
export { default as ReqoreEntityRow } from './components/EntityRow';
export { ReqoreDropdownDivider, ReqoreDropdownItem } from './components/Dropdown/item';
export { ReqoreEffect, ReqoreTextEffect } from './components/Effect';
export { ReqoreEmptyState } from './components/EmptyState';
export { ReqoreErrorBoundary } from './components/ErrorBoundary';
export { ReqoreFadeScroller } from './components/FadeScroller';
export { ReqoreFeatureCard } from './components/FeatureCard';
export { ReqoreMarkdownBlock } from './components/MarkdownBlock';
export type { IReqoreMarkdownBlockProps } from './components/MarkdownBlock';
export { ReqoreModalsWrapper } from './components/GlobalModalsWrapper';
export {
  getSectionHeadingEffect,
  ReqoreH1,
  ReqoreH2,
  ReqoreH3,
  ReqoreH4,
  ReqoreH5,
  ReqoreH6,
  ReqoreHeading,
} from './components/Header';
export { default as ReqoreIcon } from './components/Icon';
export { ReqoreIconPicker } from './components/IconPicker';
export { default as ReqoreInput } from './components/Input';
export {
  default as ReqoreKeyboardShortcut,
  ReqoreKeyboardShortcut as ReqoreKeyboardShortcutComponent,
} from './components/KeyboardShortcut';
export type { IReqoreKeyboardShortcutProps } from './components/KeyboardShortcut';
export {
  formatShortcut,
  formatShortcutCombo,
  isMacOS,
  shortcutHasModifier,
} from './helpers/shortcuts';
export type { TReqoreKeyboardShortcut } from './helpers/shortcuts';
/* The swipe judgement the library's own gestures share (a sheet pushed away, the tier stack),
   so a consumer's gesture can feel the same under the finger. */
export { getSwipeStep, SWIPE } from './helpers/gestures';
export { POSIX_LOCALE, resolveLocale, toLanguageTag } from './helpers/locale';
export { scheduleOnTimer } from './helpers/schedule';
export type { TReqoreSchedule } from './helpers/schedule';
export type { ISwipeThresholds } from './helpers/gestures';
export {
  createHoverGate,
  isHoveringPointer,
  useHoverGate,
  watchHoverGate,
} from './helpers/hoveringPointer';
export type { IReqoreHoverGate, IReqoreHoveringPointerEvent } from './helpers/hoveringPointer';
/* Copying and UUIDs that work outside a secure context too (a page served over plain http),
   for a consumer's own copy controls to say when a copy did not happen. */
export { ClipboardUnavailableError, copyText, randomUuid } from './helpers/secureContextApis';
/* The colour drawn behind an element, for a consumer's own box that must hide what passes
   under it, as a sticky control group does. */
export { getSurfaceBehind } from './helpers/layout';
export { ReqoreKeyValueTable } from './components/KeyValueTable';
export * from './components/Label';
export { default as ReqoreLayoutContent } from './components/Layout/content';
export { default as ReqoreLink } from './components/Link';
export type { IReqoreLinkProps } from './components/Link';
export { default as ReqoreMenu } from './components/Menu';
export { default as ReqoreMenuDivider } from './components/Menu/divider';
export { default as ReqoreMenuItem } from './components/Menu/item';
export { ReqoreMenuSection } from './components/Menu/section';
export { default as ReqoreMessage } from './components/Message';
export { ReqoreModal } from './components/Modal';
export { ReqoreMultiSelect } from './components/MultiSelect';
export { default as ReqoreNavRail } from './components/NavRail';
export type {
  IReqoreNavRailItem,
  IReqoreNavRailProps,
  IReqoreNavRailSubItem,
  TReqoreNavRailPosition,
} from './components/NavRail';
export { ReqoreFooter, ReqoreHeader } from './components/Navbar';
export { default as ReqoreNavbarDivider } from './components/Navbar/divider';
export { default as ReqoreNavbarGroup } from './components/Navbar/group';
export { default as ReqoreNavbarItem } from './components/Navbar/item';
export { default as ReqoreNotificationsWrapper } from './components/Notifications';
export { default as ReqoreNotification } from './components/Notifications/notification';
export type {
  IReqoreNotificationAction,
  IReqoreNotificationDefaults,
  IReqoreNotificationProps,
} from './components/Notifications/notification';
export { ReqorePagination } from './components/Paging';
export {
  PANEL_PINNED_OVERLAP_PX,
  PANEL_TITLE_GAP_VAR,
  ReqorePanel,
  ReqorePanelSkeleton,
} from './components/Panel';
export { ReqoreP, ReqoreP as ReqoreParagraph } from './components/Paragraph';
export { ReqorePopover } from './components/Popover';
export { default as ReqoreProgress } from './components/Progress';
export { default as ReqoreRadioGroup } from './components/RadioGroup';
export { default as ReqoreRating } from './components/Rating';
export { default as ReqoreSegmentedControl } from './components/SegmentedControl';
export { default as ReqoreSeverityRow } from './components/SeverityRow';
// How a narrow `ReqoreEntityRow` / `ReqoreSeverityRow` shows its actions (`narrowActions`), and what an action says
// where it is drawn compactly (`shortLabel`).
export type {
  IReqoreRowActionShortLabel,
  TReqoreNarrowRowActions,
} from './components/RowActionsMenu';
export { ReqoreRichTextEditor } from './components/RichTextEditor';
export type {
  IReqoreRichTextEditorProps,
  TReqoreRichTextEditorRef,
} from './components/RichTextEditor';
export { ReqoreSelect } from './components/Select';
export { ReqoreSkeleton } from './components/Skeleton';
export { ReqoreSlider } from './components/Slider';
export { ReqoreHorizontalSpacer, ReqoreSpacer, ReqoreVerticalSpacer } from './components/Spacer';
export { ReqoreSpan } from './components/Span';
export { ReqoreSpinner } from './components/Spinner';
export { default as ReqoreStackedBar } from './components/StackedBar';
export { default as ReqoreStatistic, STATISTIC_FIGURE_CAP_VAR } from './components/Statistic';
export type {
  IReqoreStatisticProps,
  IReqoreStatisticTrend,
  TReqoreStatisticValueElement,
} from './components/Statistic';
export {
  ReqoreStatisticGroup,
  STATISTIC_GROUP_CUT_FADE_PX,
  STATISTIC_GROUP_MAX,
} from './components/StatisticGroup';
export type {
  IReqoreStatisticGroupItem,
  IReqoreStatisticGroupProps,
} from './components/StatisticGroup';
export { default as ReqoreTable } from './components/Table';
export type {
  IReqoreTableExpandedRowContext,
  TReqoreTableCellAction,
  TReqoreTableRowEffect,
} from './components/Table';
export { ReqoreTableBodyCell } from './components/Table/cell';
export { ReqoreTableHeaderCell } from './components/Table/headerCell';
export { default as ReqoreTableRow } from './components/Table/row';
export { ReqoreTableValue } from './components/Table/value';
// The column picker's entries, for a page that draws its own toolbar beside the table.
export { getTableColumnsPickerItems } from './components/Table/helpers';
// The column picker and the export, for a page that keeps them in its own toolbar's "⋯".
export { useReqoreTableControls } from './components/Table/controls';
export type {
  IReqoreTableControls,
  IUseReqoreTableControlsOptions,
} from './components/Table/controls';
/* The geometric guard for tables — what a consumer's own tests assert so that
   "a row's box contains its content" keeps holding in THEIR tables too — is
   NOT here. It is published as `@qoretechnologies/reqore/testing`, because
   reqore ships CommonJS with no `sideEffects` flag: anything re-exported from
   this barrel reaches every consumer's bundle whether or not it is imported,
   and a two-hundred-line layout-measuring helper that no application renders
   with has no business there. See `src/testing/index.ts`. */
export { default as ReqoreTabs } from './components/Tabs';
export { default as ReqoreTabsContent } from './components/Tabs/content';
export { default as ReqoreTabsListItem } from './components/Tabs/item';
export { default as ReqoreTabsList } from './components/Tabs/list';
export { DEFAULT_TABS_OVERFLOW_MENU_MAX_HEIGHT } from './components/Tabs/list';
export { default as ReqoreTag } from './components/Tag';
export { default as ReqoreTagGroup } from './components/Tag/group';
export { default as ReqoreTestimonial } from './components/Testimonial';
export { default as ReqoreTextarea } from './components/Textarea';
export { ReqoreTier } from './components/Tier';
export { ReqoreTierGroup } from './components/Tier/group';
export { ReqoreCardStack } from './components/CardStack';
export { TimeAgo as ReqoreTimeAgo } from './components/TimeAgo';
export { default as ReqoreTimeline } from './components/Timeline';
export { ReqoreTree } from './components/Tree';
export { Colors as ReqoreColors } from './constants/colors';
export { FONT_FAMILY_SHORTHANDS as ReqoreFonts } from './constants/fonts';
export { ReqoreSizes } from './constants/sizes';
export { ReqoreIntents } from './constants/theme';
export type { IReqoreTypeScale } from './constants/theme';
/* The px a size renders its text at, as the theme's `typeScale` decides it — for a consumer's own
   element that has to sit at the same size as the Reqore text beside it. */
export {
  getControlTextSize,
  getDisplaySize,
  getDisplayWeight,
  getHeadingSize,
  getTagTextSize,
  getTextSize,
} from './helpers/typeScale';
export { ReqorePaginationContainer } from './containers/Paging';
export { default as ReqoreNotifications, modalStore } from './containers/ReqoreProvider';
export type {
  IReqoreConfirmationDefaults,
  IReqoreConfirmationModal,
} from './containers/ReqoreProvider';
export { default as ReqoreUIProvider } from './containers/UIProvider';
export { ReqoreTypeScaleScope } from './containers/ThemeProvider';
export type { IReqoreTypeScaleScopeProps } from './containers/ThemeProvider';
export { default as ReqoreContext } from './context/ReqoreContext';
export { NARROW_DIALOG_WIDTHS } from './context/ReqoreContext';
export type {
  IReqoreDialogWidths,
  IReqoreDrawerDefaults,
  IReqorePanelDefaults,
} from './context/ReqoreContext';
export { default as ReqoreThemeContext } from './context/ThemeContext';
export { ReqoreSurfaceContext } from './context/SurfaceContext';
export type { IReqoreSurface } from './context/SurfaceContext';
export { useReqoreControlGroup } from './context/ControlGroupContext';
export type { IReqoreControlGroupContext } from './context/ControlGroupContext';
export { useCloneThroughFragments } from './hooks/useCloneThroughFragments';
export { default as useLatestZIndex } from './hooks/useLatestZIndex';
export { useReqorePaging } from './hooks/usePaging';
export { useReqore } from './hooks/useReqore';
export { useReqoreProperty } from './hooks/useReqoreContext';
export {
  REQORE_MARQUEE_OPT_OUT,
  useMarqueeOnHover,
  type IReqoreMarqueeOptions,
} from './hooks/useMarqueeOnHover';
export { useReqoreTheme } from './hooks/useTheme';
