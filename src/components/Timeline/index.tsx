import { rgba } from 'polished';
import { forwardRef, memo, useCallback, useState } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import {
  GAP_FROM_SIZE,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  RADIUS_FROM_SIZE,
  TSizes,
} from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme } from '../../constants/theme';
import { changeLightness, getFocusRingColor, getReadableColor } from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { getOneLessSize } from '../../helpers/utils';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useNarrowContainer } from '../../hooks/useNarrowContainer';
import { useReqoreProperty } from '../../hooks/useReqoreContext';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreComponent,
  IReqoreDisabled,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreFluid,
  IWithReqoreSize,
  TReqoreTooltipProp,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { TReqoreBadge } from '../Button';
import ReqoreControlGroup from '../ControlGroup';
import { IReqoreEffect, TReqoreEffectColor } from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { ReqoreP } from '../Paragraph';
import { ReqoreSpan } from '../Span';
import ReqoreTag, { IReqoreTagProps } from '../Tag';
import ReqoreTagGroup from '../Tag/group';
import { TimeAgo } from '../TimeAgo';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreTimelineItem extends IReqoreDisabled, IReqoreIntent {
  /** Title of the timeline item */
  title?: string;
  /** Content/description of the timeline item */
  content?: React.ReactNode;
  /** Timestamp or date to display */
  timestamp?: string | number;
  /** Display timestamp as relative time (e.g., "2 hours ago") */
  relativeTime?: boolean;
  /** Icon to display in the timeline marker */
  icon?: IReqoreIconName;
  /** Custom color for the icon */
  iconColor?: TReqoreEffectColor;
  /** Additional props passed to the ReqoreIcon component */
  iconProps?: Partial<IReqoreIconProps>;
  /** Click handler for interactive items */
  onClick?: () => void;
  /** Tooltip for the timeline item */
  tooltip?: TReqoreTooltipProp;
  /** Badge(s) to display next to the title */
  badge?: TReqoreBadge | TReqoreBadge[];
  /** Whether the item is collapsible */
  collapsible?: boolean;
  /** Whether the item is initially collapsed (only if collapsible) */
  isCollapsed?: boolean;
  /** Effect for the title */
  titleEffect?: IReqoreEffect;
  /** Effect for the content */
  contentEffect?: IReqoreEffect;
  /**
   * The step that matters now: the current one, or the one that needs attention. Its marker
   * gets a halo in the item's colour (its `intent`, else the timeline's, else the neutral line
   * colour) and its title is bolder. Marks the item `aria-current="step"`.
   */
  highlighted?: boolean;
  /**
   * The step is running: its marker shows a spinning loader (`LoaderLine`) in place of its icon
   * or dot, in the item's colour. Under `prefers-reduced-motion` the loader stands still. Marks
   * the item `aria-busy="true"`.
   */
  pending?: boolean;
}

/**
 * A folded run of timeline items, rendered as a single compact "N hidden"
 * marker that expands the hidden items inline on click (GitHub-diff style).
 * Purely visual — the caller decides which consecutive items to fold and
 * passes them here. Only honored in vertical mode.
 */
export interface IReqoreTimelineCollapsedRange {
  /** The items hidden inside this run. */
  collapsedItems: IReqoreTimelineItem[];
  /** Text next to the dots; defaults to `${n} hidden`. */
  label?: string;
  /**
   * Text shown next to the dots when the run is expanded (i.e. the "re-fold"
   * affordance). Defaults to `'Hide'`.
   */
  expandedLabel?: string;
  /** Marker icon for the folded run; defaults to a vertical 3-dots. */
  icon?: IReqoreIconName;
  iconColor?: TReqoreEffectColor;
  /** Start expanded. Defaults to `false` (folded). */
  defaultExpanded?: boolean;
}

/** A timeline entry: either a normal item or a folded run of items. */
export type TReqoreTimelineEntry = IReqoreTimelineItem | IReqoreTimelineCollapsedRange;

/** Narrows a timeline entry to a folded run. */
export function isReqoreTimelineCollapsedRange(
  entry: TReqoreTimelineEntry
): entry is IReqoreTimelineCollapsedRange {
  return 'collapsedItems' in entry && Array.isArray(entry.collapsedItems);
}

export interface IReqoreTimelineProps
  extends Omit<React.HTMLAttributes<HTMLOListElement>, 'children'>,
    IReqoreComponent,
    IWithReqoreCustomTheme,
    IReqoreIntent,
    IWithReqoreFluid,
    IWithReqoreSize {
  /**
   * Array of timeline entries to display. An entry is either a normal
   * `IReqoreTimelineItem` or an `IReqoreTimelineCollapsedRange` — a folded run
   * of items shown as a single "N hidden" marker that expands on click.
   */
  items: TReqoreTimelineEntry[];
  /**
   * Layout direction. `'vertical'` stacks items top-to-bottom (default).
   * `'horizontal'` lays them out left-to-right with the connector line between markers.
   * Horizontal timelines do not render the `content` body or collapse controls — only
   * marker, title, timestamp and badges are shown.
   */
  direction?: 'vertical' | 'horizontal';
  /**
   * When `true` (default), `direction='horizontal'` automatically falls back to vertical on
   * mobile viewports — horizontal step indicators get cramped on narrow screens. Set to
   * `false` to force the requested direction regardless of viewport.
   */
  responsive?: boolean;
  /**
   * Minimum vertical gap between markers — i.e. the length of the connector
   * line — in `direction='vertical'`. A `TSizes` maps to a sensible pixel value;
   * a `number` is used as raw pixels. Without it an icons-only timeline (items
   * with no `title`, `content` or `timestamp`) collapses every row to the marker
   * height, so the connector line has zero length and disappears — set `spacing`
   * to keep the line visible. Acts as a floor: rows that are already taller (rich
   * content) are unaffected. Ignored for `direction='horizontal'`.
   */
  spacing?: TSizes | number;
  /**
   * Controlled collapsed state — map of item index to collapsed boolean.
   * When provided, the component becomes controlled for those indices.
   * Items not in the map fall back to their own `isCollapsed` prop.
   * Only honored in vertical mode.
   */
  collapsedState?: Record<number, boolean>;
  /** Callback fired when any item's collapsed state changes (click, keyboard, etc.) */
  onCollapseChange?: (index: number, isCollapsed: boolean) => void;
  /**
   * Callback fired when a folded run (`IReqoreTimelineCollapsedRange`) is
   * expanded or re-folded. `index` is the entry's index in `items`.
   */
  onRangeToggle?: (index: number, isExpanded: boolean) => void;
  /**
   * Where an item's body (its timestamp and content) goes while the timeline's own box is
   * narrower than `NARROW_CONTAINER_BREAKPOINT_PX` (480px). Vertical timelines only.
   *
   * - `'beside'` (default): in the column beside the markers, as on a wide box.
   * - `'under'`: under the item's marker and title, from just past the line down the marker's
   *   middle, so the line still joins the markers. The marker and the title still share the first
   *   line. In a phone-width box the column beside the markers takes a tenth of the width from
   *   every line of a long body (a list, a form, a row of buttons); under, the body gets most of it
   *   back.
   *
   * The width measured is the timeline's own, not the window's, so a timeline in a narrow
   * drawer on a wide screen folds too. The timeline says which layout it drew in `data-narrow`.
   */
  narrowLayout?: 'beside' | 'under';
}

export interface IReqoreTimelineStyle {
  theme: IReqoreTheme;
  size: TSizes;
  fluid?: boolean;
  direction?: 'vertical' | 'horizontal';
}

export interface IReqoreTimelineItemStyle extends IReqoreTimelineStyle {
  isClickable?: boolean;
  isLast?: boolean;
  disabled?: boolean;
  hasIntent?: boolean;
  isCollapsed?: boolean;
  /** Render the connector line dotted (used around a collapsed run). */
  dashed?: boolean;
  /** Minimum connector length (px) below this marker; vertical mode only. */
  spacing?: number;
  /** The highlighted step: the marker draws a halo. */
  $highlighted?: boolean;
  /** `narrowLayout='under'` in a narrow box: the body goes under the marker and the title. */
  $stacked?: boolean;
}

// Size of the timeline marker (icon container) - made smaller
const MARKER_SIZE_FROM_SIZE: Record<TSizes, number> = {
  micro: 14,
  tiny: 18,
  small: 22,
  normal: 26,
  big: 32,
  huge: 40,
  massive: 50,
};

// Default connector-line length (vertical gap between markers) for
// `spacing='<size>'`. Chosen so an icons-only timeline reads as a clear
// line-with-dots at every size.
const SPACING_FROM_SIZE: Record<TSizes, number> = {
  micro: 8,
  tiny: 10,
  small: 14,
  normal: 18,
  big: 24,
  huge: 32,
  massive: 44,
};

// Width of the halo round a highlighted marker
const HALO_FROM_SIZE: Record<TSizes, number> = {
  micro: 2,
  tiny: 3,
  small: 3,
  normal: 4,
  big: 5,
  huge: 6,
  massive: 7,
};

// Line width for the connector
const LINE_WIDTH_FROM_SIZE: Record<TSizes, number> = {
  micro: 1,
  tiny: 1,
  small: 2,
  normal: 2,
  big: 2,
  huge: 3,
  massive: 3,
};

/** Stacked (`narrowLayout='under'`), where an item's body starts: just past the line down the
 *  marker's middle, so the body keeps most of the width and the line still joins the markers. */
const STACKED_BODY_INDENT_FROM_SIZE = (size: TSizes): number =>
  MARKER_SIZE_FROM_SIZE[size] / 2 + LINE_WIDTH_FROM_SIZE[size] / 2 + PADDING_FROM_SIZE[size];

// `direction` and `spacing` lay the timeline out; both are SVG attributes, so the elements
// would otherwise keep them.
const StyledTimeline = styled.ol.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'spacing'),
})<IReqoreTimelineStyle>`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: ${({ direction }) => (direction === 'horizontal' ? 'row' : 'column')};
  width: ${({ fluid, direction }) =>
    direction === 'horizontal' ? '100%' : fluid ? '100%' : 'auto'};
  ${({ direction }) =>
    direction === 'horizontal' &&
    css`
      align-items: flex-start;
    `}
`;

// `disabled` dims the item; an `li` has no such attribute (the item says so with `aria-disabled`).
const StyledTimelineItem = styled.li.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'disabled', 'spacing'),
})<IReqoreTimelineItemStyle>`
  display: flex;
  position: relative;

  ${({ direction, theme, size, isLast }) =>
    direction === 'horizontal' &&
    css`
      flex-direction: column;
      align-items: center;
      flex: 1 1 0;
      min-width: 0;
      text-align: center;

      /* Connector line to the next item. Each item is the same flex width, so the line
         starts at the right edge of this item's marker and ends at the left edge of the
         next item's marker — distance = item_width - marker_size. */
      &::after {
        content: '';
        position: absolute;
        top: ${MARKER_SIZE_FROM_SIZE[size] / 2 - LINE_WIDTH_FROM_SIZE[size] / 2}px;
        left: calc(50% + ${MARKER_SIZE_FROM_SIZE[size] / 2}px);
        width: calc(100% - ${MARKER_SIZE_FROM_SIZE[size]}px);
        height: ${LINE_WIDTH_FROM_SIZE[size]}px;
        background-color: ${rgba(changeLightness(theme.main, 0.1), 0.4)};
        ${isLast &&
        css`
          display: none;
        `}
      }
    `}

  ${({ direction, spacing, isLast, size }) =>
    direction !== 'horizontal' &&
    spacing !== undefined &&
    !isLast &&
    css`
      /* Floor the row height so the connector line (which runs from the marker
         to the item's bottom edge) has length even when the row has no content. */
      min-height: ${MARKER_SIZE_FROM_SIZE[size] + spacing}px;
    `}

  /* Stacked (narrowLayout='under' in a narrow box): the marker and the title share the first
     line and the body spans the whole width under them. The content wrapper is display: contents
     (see StyledTimelineContent), so its parts are this grid's items; the elements stay the same,
     so nothing inside the body is remounted when the box crosses the width. Its padding is lost
     with it, so the item keeps the gap to the next one. */
  ${({ $stacked, direction, size }) =>
    $stacked &&
    direction !== 'horizontal' &&
    css`
      display: grid;
      grid-template-columns: ${MARKER_SIZE_FROM_SIZE[size]}px minmax(0, 1fr);
      column-gap: ${PADDING_FROM_SIZE[size]}px;
      align-items: start;
      padding-bottom: ${PADDING_FROM_SIZE[size] * 2}px;
    `}

  ${({ disabled }) =>
    disabled &&
    css`
      opacity: 0.5;
      pointer-events: none;
    `}

  ${({ isClickable, theme }) =>
    isClickable &&
    css`
      cursor: pointer;

      @media ${reqoreMedia.hover} {
        &:hover .reqore-timeline-marker {
          background-color: ${rgba(changeLightness(theme.main, 0.1), 0.3)};
          transform: scale(1.1);
        }
      }

      &:focus-visible {
        outline: 2px solid ${getFocusRingColor(theme)};
        outline-offset: 2px;
        border-radius: ${RADIUS_FROM_SIZE.normal}px;
      }
    `}
`;

const StyledTimelineMarkerWrapper = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'spacing'),
})<IReqoreTimelineItemStyle>`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  width: ${({ size }) => MARKER_SIZE_FROM_SIZE[size]}px;
  margin-right: ${({ direction, size }) =>
    direction === 'horizontal' ? 0 : `${PADDING_FROM_SIZE[size]}px`};
  position: relative;

  /* Stacked, the wrapper is the first cell of the marker's line only; it steps out of positioning, so
     the line (absolute) measures against the whole item and runs past the body to the next marker. */
  ${({ $stacked }) =>
    $stacked &&
    css`
      margin-right: 0;
      grid-column: 1;
      grid-row: 1;
      position: static;
    `}
`;

const StyledTimelineMarker = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'spacing'),
})<IReqoreTimelineItemStyle>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${({ size }) => MARKER_SIZE_FROM_SIZE[size]}px;
  height: ${({ size }) => MARKER_SIZE_FROM_SIZE[size]}px;
  border-radius: 50%;
  background-color: ${({ theme, hasIntent }) =>
    hasIntent ? rgba(theme.main, 0.2) : rgba(changeLightness(theme.main, 0.1), 0.2)};
  border: ${({ size }) => LINE_WIDTH_FROM_SIZE[size]}px solid
    ${({ theme, hasIntent }) =>
      hasIntent ? theme.main : rgba(changeLightness(theme.main, 0.2), 0.6)};
  transition: all 0.2s ease-in-out;
  flex-shrink: 0;
  z-index: 1;

  ${({ $highlighted, theme, hasIntent, size }) =>
    $highlighted &&
    css`
      box-shadow: 0 0 0 ${HALO_FROM_SIZE[size]}px
        ${rgba(hasIntent ? theme.main : changeLightness(theme.main, 0.2), 0.3)};
    `}

  /* A pending step's loader spins (ReqoreIcon animation spin), except where motion is
     unwelcome: there it stands still and still reads as a loader. */
  @media (prefers-reduced-motion: reduce) {
    .reqore-timeline-pending-icon {
      animation: none;
    }
  }
`;

const StyledTimelineDot = styled.div<IReqoreTimelineItemStyle>`
  width: ${({ size }) => Math.max(4, ICON_FROM_SIZE[size] / 4)}px;
  height: ${({ size }) => Math.max(4, ICON_FROM_SIZE[size] / 4)}px;
  border-radius: 50%;
  background-color: ${({ theme, hasIntent }) =>
    hasIntent ? theme.main : changeLightness(theme.main, 0.2)};
`;

// Line now positioned to connect markers (icon to icon) — vertical mode only.
// Horizontal mode draws its connector via a pseudo-element on StyledTimelineItem.
const StyledTimelineLine = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'spacing'),
})<IReqoreTimelineItemStyle>`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top: ${({ size }) => MARKER_SIZE_FROM_SIZE[size]}px;
  bottom: 0;
  width: ${({ size }) => LINE_WIDTH_FROM_SIZE[size]}px;

  ${({ dashed, theme }) =>
    dashed
      ? css`
          /* Dotted connector — signals the folded/skipped run boundary. */
          background-image: linear-gradient(
            to bottom,
            ${rgba(changeLightness(theme.main, 0.2), 0.6)} 0 3px,
            transparent 3px 7px
          );
          background-size: 100% 7px;
          background-repeat: repeat-y;
        `
      : css`
          background-color: ${rgba(changeLightness(theme.main, 0.1), 0.4)};
        `}

  /* Stacked, the line runs down the marker's column of the whole item, the body beside it
     (\`STACKED_BODY_INDENT_FROM_SIZE\`): without it the markers read as separate steps. */
  ${({ $stacked, size }) =>
    $stacked &&
    css`
      left: ${MARKER_SIZE_FROM_SIZE[size] / 2}px;
    `}

  ${({ isLast }) =>
    isLast &&
    css`
      display: none;
    `}
`;

const StyledTimelineContent = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('direction', 'spacing'),
})<IReqoreTimelineItemStyle>`
  flex: 1;
  min-width: 0;
  ${({ direction, size, theme }) =>
    direction === 'horizontal'
      ? css`
          padding-top: ${GAP_FROM_SIZE[size]}px;
          padding-bottom: 0;
          width: 100%;
          text-align: center;
        `
      : css`
          padding-top: ${Math.max(
            0,
            (MARKER_SIZE_FROM_SIZE[size] - getTextSize(theme, size)) / 2 - 2
          )}px;
          padding-bottom: ${PADDING_FROM_SIZE[size] * 2}px;
        `}

  /* Stacked: the wrapper steps aside, so the title takes the second column of the marker's line
     and the timestamp and the body span the item's whole width under it. */
  ${({ $stacked, size }) =>
    $stacked &&
    css`
      display: contents;

      > * {
        grid-column: 1 / -1;
        min-width: 0;
        margin-left: ${STACKED_BODY_INDENT_FROM_SIZE(size)}px;
      }

      > .reqore-timeline-heading {
        grid-column: 2;
        grid-row: 1;
        margin-left: 0;
        align-self: center;
        min-height: ${MARKER_SIZE_FROM_SIZE[size]}px;
        align-items: center;
      }
    `}
`;

const StyledTimelineDetails = styled.div<IReqoreTimelineItemStyle>`
  display: grid;
  transition: grid-template-rows 0.2s ease-in-out, opacity 0.2s ease-in-out,
    margin-top 0.2s ease-in-out;

  ${({ isCollapsed }) =>
    isCollapsed &&
    css`
      grid-template-rows: 0fr;
      opacity: 0;
      margin-top: 0;
    `}

  ${({ isCollapsed, size }) =>
    !isCollapsed &&
    css`
      grid-template-rows: 1fr;
      opacity: 1;
      margin-top: ${GAP_FROM_SIZE[size]}px;
    `}

  > * {
    overflow: hidden;
    min-height: 0;
  }
`;

interface IBadgeProps extends IWithReqoreSize {
  content?: TReqoreBadge | TReqoreBadge[];
}

const TimelineBadge = memo(({ size, content }: IBadgeProps) => {
  const renderTag = useCallback(
    (badge: TReqoreBadge, key: number) => (
      <ReqoreTag
        key={key}
        size={getOneLessSize(size)}
        asBadge
        className='reqore-timeline-badge'
        labelAlign='center'
        minimal
        {...(typeof badge === 'string' || typeof badge === 'number'
          ? { label: badge }
          : (badge as IReqoreTagProps))}
      />
    ),
    [size]
  );

  if (!content && content !== 0) {
    return null;
  }

  if (Array.isArray(content)) {
    return (
      <ReqoreTagGroup className='reqore-timeline-badges'>
        {content.map((badge, index) => renderTag(badge, index))}
      </ReqoreTagGroup>
    );
  }

  return renderTag(content, 0);
});

interface ITimelineItemRendererProps {
  item: IReqoreTimelineItem;
  isLast: boolean;
  size: TSizes;
  customTheme?: IReqoreTimelineProps['customTheme'];
  intent?: IReqoreTimelineProps['intent'];
  baseTheme: IReqoreTheme;
  isCollapsed: boolean;
  direction: 'vertical' | 'horizontal';
  /** Minimum connector length (px) below this marker; vertical mode only. */
  spacing?: number;
  /** Draw this item's downward connector dotted (next to a collapsed run). */
  lineDashed?: boolean;
  /** The body goes under the marker and the title (`narrowLayout='under'` in a narrow box). */
  stacked?: boolean;
  onToggle: (event: React.MouseEvent) => void;
  onItemClick: (item: IReqoreTimelineItem) => void;
  onKeyDown: (event: React.KeyboardEvent, item: IReqoreTimelineItem) => void;
}

const TITLE_STYLE: React.CSSProperties = { fontWeight: 500 };
const HIGHLIGHTED_TITLE_STYLE: React.CSSProperties = { fontWeight: 700 };

const TimelineItemRenderer = memo(
  ({
    item,
    isLast,
    size,
    customTheme,
    intent,
    baseTheme,
    isCollapsed,
    direction,
    spacing,
    lineDashed,
    stacked,
    onToggle,
    onItemClick,
    onKeyDown,
  }: ITimelineItemRendererProps) => {
    const itemTheme = useReqoreTheme('main', customTheme, item.intent || intent);
    const isClickable = !!item.onClick && !item.disabled;
    const hasIntent = !!(item.intent || intent);
    const isHorizontal = direction === 'horizontal';
    // Horizontal mode is intentionally minimal: no expanding/collapsing and no content body.
    const showCollapsible = !isHorizontal && item.collapsible;
    const showContent = !isHorizontal && item.content;

    const itemContent = (
      <StyledTimelineItem
        theme={itemTheme}
        size={size}
        direction={direction}
        spacing={spacing}
        isClickable={isClickable}
        isLast={isLast}
        $stacked={stacked}
        disabled={item.disabled}
        aria-disabled={item.disabled || undefined}
        onClick={() => onItemClick(item)}
        onKeyDown={(e) => onKeyDown(e, item)}
        tabIndex={isClickable ? 0 : undefined}
        role='listitem'
        aria-current={item.highlighted ? 'step' : undefined}
        aria-busy={item.pending ? true : undefined}
        className={`reqore-timeline-item${
          item.highlighted ? ' reqore-timeline-item-highlighted' : ''
        }${item.pending ? ' reqore-timeline-item-pending' : ''}`}
      >
        <StyledTimelineMarkerWrapper
          theme={itemTheme}
          size={size}
          direction={direction}
          $stacked={stacked}
        >
          <StyledTimelineMarker
            theme={itemTheme}
            size={size}
            hasIntent={hasIntent}
            $highlighted={item.highlighted}
            className='reqore-timeline-marker'
          >
            {item.pending ? (
              <ReqoreIcon
                icon='LoaderLine'
                animation='spin'
                size={getOneLessSize(getOneLessSize(size))}
                color={item.iconColor || (hasIntent ? itemTheme.main : undefined)}
                className='reqore-timeline-pending-icon'
              />
            ) : item.icon ? (
              <ReqoreIcon
                icon={item.icon}
                size={getOneLessSize(getOneLessSize(size))}
                color={item.iconColor || (hasIntent ? itemTheme.main : undefined)}
                {...item.iconProps}
              />
            ) : (
              <StyledTimelineDot theme={itemTheme} size={size} hasIntent={hasIntent} />
            )}
          </StyledTimelineMarker>
          {!isHorizontal && (
            <StyledTimelineLine
              theme={baseTheme}
              size={size}
              isLast={isLast}
              dashed={lineDashed}
              $stacked={stacked}
              className='reqore-timeline-line'
            />
          )}
        </StyledTimelineMarkerWrapper>
        <StyledTimelineContent
          theme={baseTheme}
          size={size}
          direction={direction}
          $stacked={stacked}
        >
          {item.title && (
            <ReqoreControlGroup
              className='reqore-timeline-heading'
              verticalAlign='flex-start'
              horizontalAlign={isHorizontal ? 'center' : undefined}
              vertical={isHorizontal}
              gapSize={size}
              onClick={showCollapsible ? (e) => onToggle(e) : undefined}
              style={showCollapsible ? { cursor: 'pointer' } : undefined}
            >
              {showCollapsible && (
                <ReqoreIcon
                  icon='ArrowDownSLine'
                  size={getOneLessSize(size)}
                  color={getReadableColor(baseTheme, undefined, undefined)}
                  rotation={isCollapsed ? -90 : 0}
                  className='reqore-timeline-collapse'
                  style={{ flexShrink: 0 }}
                />
              )}
              <ReqoreSpan
                size={size}
                effect={item.titleEffect}
                className='reqore-timeline-title'
                style={item.highlighted ? HIGHLIGHTED_TITLE_STYLE : TITLE_STYLE}
              >
                {item.title}
              </ReqoreSpan>
              {(item.badge || item.badge === 0) && (
                <TimelineBadge content={item.badge} size={size} />
              )}
            </ReqoreControlGroup>
          )}
          {item.timestamp && (
            <ReqoreSpan
              size={getOneLessSize(getOneLessSize(size))}
              className='reqore-timeline-timestamp'
              style={{
                color: rgba(getReadableColor(baseTheme, undefined, undefined), 0.5),
                display: 'block',
                marginTop: `${GAP_FROM_SIZE[size]}px`,
                textAlign: isHorizontal ? 'center' : undefined,
              }}
            >
              {item.relativeTime ? <TimeAgo time={item.timestamp} /> : item.timestamp}
            </ReqoreSpan>
          )}
          {showContent && (
            <StyledTimelineDetails theme={baseTheme} size={size} isCollapsed={isCollapsed}>
              <div>
                {typeof item.content === 'string' || typeof item.content === 'number' ? (
                  <ReqoreP
                    size={getOneLessSize(size)}
                    effect={item.contentEffect}
                    className='reqore-timeline-content'
                    style={{
                      color: rgba(getReadableColor(baseTheme, undefined, undefined), 0.7),
                      lineHeight: 1.5,
                    }}
                  >
                    {item.content}
                  </ReqoreP>
                ) : (
                  <div className='reqore-timeline-content'>{item.content}</div>
                )}
              </div>
            </StyledTimelineDetails>
          )}
        </StyledTimelineContent>
      </StyledTimelineItem>
    );

    if (item.tooltip) {
      return (
        <ReqoreTooltipComponent tooltip={item.tooltip} Component='div'>
          {itemContent}
        </ReqoreTooltipComponent>
      );
    }

    return itemContent;
  }
);

interface ICollapsedRunRendererProps {
  range: IReqoreTimelineCollapsedRange;
  isLast: boolean;
  size: TSizes;
  baseTheme: IReqoreTheme;
  expanded: boolean;
  /** Minimum connector length (px) below the marker; vertical mode only. */
  spacing?: number;
  /** As an item's: its label beside the marker, the line down the marker's column. */
  stacked?: boolean;
  onToggle: () => void;
}

/**
 * The folded "N hidden" marker for a collapsed run — one muted, clickable
 * timeline node that stands in for the hidden items (or, when expanded, a
 * "Hide" control that re-folds them). Vertical mode only.
 */
const CollapsedRunRenderer = memo(
  ({
    range,
    isLast,
    size,
    baseTheme,
    expanded,
    spacing,
    stacked,
    onToggle,
  }: ICollapsedRunRendererProps) => {
    const n = range.collapsedItems.length;
    // Hex for the icon (ReqoreIcon `color` wants a TReqoreEffectColor); rgba for
    // the label's plain CSS colour. Both muted to read as "skipped".
    const mutedIconColor = changeLightness(baseTheme.main, 0.2);
    const mutedTextColor = rgba(getReadableColor(baseTheme, undefined, undefined), 0.55);
    const label = expanded
      ? (range.expandedLabel ?? 'Hide')
      : (range.label ?? `${n} hidden`);
    return (
      <StyledTimelineItem
        theme={baseTheme}
        size={size}
        direction='vertical'
        spacing={spacing}
        isClickable
        isLast={isLast}
        $stacked={stacked}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        tabIndex={0}
        role='listitem'
        className='reqore-timeline-item reqore-timeline-collapsed-run'
      >
        <StyledTimelineMarkerWrapper
          theme={baseTheme}
          size={size}
          direction='vertical'
          $stacked={stacked}
        >
          <StyledTimelineMarker
            theme={baseTheme}
            size={size}
            hasIntent={false}
            className='reqore-timeline-marker'
          >
            <ReqoreIcon
              icon={range.icon ?? (expanded ? 'ArrowUpSLine' : 'More2Line')}
              size={getOneLessSize(getOneLessSize(size))}
              color={range.iconColor ?? mutedIconColor}
            />
          </StyledTimelineMarker>
          {!isLast && (
            <StyledTimelineLine
              theme={baseTheme}
              size={size}
              isLast={isLast}
              dashed={!expanded}
              $stacked={stacked}
              className='reqore-timeline-line'
            />
          )}
        </StyledTimelineMarkerWrapper>
        <StyledTimelineContent
          theme={baseTheme}
          size={size}
          direction='vertical'
          $stacked={stacked}
        >
          <ReqoreControlGroup
            className='reqore-timeline-heading'
            verticalAlign='center'
            gapSize={size}
            style={{ cursor: 'pointer' }}
          >
            <ReqoreSpan
              size={size}
              className='reqore-timeline-collapsed-run-label'
              style={{ fontWeight: 500, color: mutedTextColor }}
            >
              {label}
            </ReqoreSpan>
          </ReqoreControlGroup>
        </StyledTimelineContent>
      </StyledTimelineItem>
    );
  }
);

const ReqoreTimeline = memo(
  forwardRef<HTMLOListElement, IReqoreTimelineProps>(
    (
      {
        items,
        size = 'normal',
        customTheme,
        inheritCustomTheme,
        intent,
        fluid = false,
        className,
        direction: directionProp = 'vertical',
        responsive = true,
        spacing,
        collapsedState,
        onCollapseChange,
        onRangeToggle,
        narrowLayout = 'beside',
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
      const baseTheme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const isMobile = useReqoreProperty('isMobile');
      // Horizontal step rows get cramped on narrow viewports. Auto-fall back to vertical on
      // mobile unless the caller explicitly opts out via `responsive={false}`.
      const direction =
        responsive && isMobile && directionProp === 'horizontal' ? 'vertical' : directionProp;
      // The timeline's own width, not the window's: a narrow drawer on a wide screen folds too.
      const [narrowRef, isNarrow] = useNarrowContainer<HTMLOListElement>();
      const { setRef } = useCombinedRefs<HTMLOListElement>(ref, narrowRef);
      const stacked = narrowLayout === 'under' && direction === 'vertical' && isNarrow;

      // Resolve `spacing` (TSizes | number | undefined) to a pixel connector
      // length once, then hand it to every row.
      const resolvedSpacing =
        spacing === undefined
          ? undefined
          : typeof spacing === 'number'
            ? spacing
            : SPACING_FROM_SIZE[spacing];

      // Internal collapse state for TOP-LEVEL items (uncontrolled mode). Folded
      // runs are skipped here — they carry their own expand state below.
      const [internalCollapsedStates, setInternalCollapsedStates] = useState<
        Record<number, boolean>
      >(() =>
        items.reduce((acc, entry, index) => {
          if (!isReqoreTimelineCollapsedRange(entry) && entry.collapsible) {
            acc[index] = entry.isCollapsed ?? false;
          }
          return acc;
        }, {} as Record<number, boolean>)
      );

      // Expand state per folded run (uncontrolled), seeded from `defaultExpanded`.
      const [expandedRanges, setExpandedRanges] = useState<Record<number, boolean>>(() =>
        items.reduce((acc, entry, index) => {
          if (isReqoreTimelineCollapsedRange(entry)) {
            acc[index] = entry.defaultExpanded ?? false;
          }
          return acc;
        }, {} as Record<number, boolean>)
      );

      // Collapse state for items rendered INSIDE an expanded run, keyed by
      // `${rangeIndex}-${nestedIndex}` (always uncontrolled).
      const [nestedCollapsedStates, setNestedCollapsedStates] = useState<
        Record<string, boolean>
      >({});

      const isControlled = collapsedState !== undefined;

      const handleItemClick = useCallback((item: IReqoreTimelineItem) => {
        if (item.onClick && !item.disabled) {
          item.onClick();
        }
      }, []);

      const handleKeyDown = useCallback((event: React.KeyboardEvent, item: IReqoreTimelineItem) => {
        if ((event.key === 'Enter' || event.key === ' ') && item.onClick && !item.disabled) {
          event.preventDefault();
          item.onClick();
        }
      }, []);

      const toggleCollapse = useCallback(
        (index: number, event: React.MouseEvent) => {
          event.stopPropagation();
          if (isControlled) {
            const entry = items[index];
            const fallback =
              entry && !isReqoreTimelineCollapsedRange(entry) ? entry.isCollapsed ?? false : false;
            const currentCollapsed = collapsedState![index] ?? fallback;
            onCollapseChange?.(index, !currentCollapsed);
          } else {
            // the host is told once, from the click: an updater is React's to run, twice in StrictMode
            const next = !internalCollapsedStates[index];
            setInternalCollapsedStates((prev) => ({ ...prev, [index]: next }));
            onCollapseChange?.(index, next);
          }
        },
        [isControlled, collapsedState, items, onCollapseChange, internalCollapsedStates]
      );

      const getIsCollapsed = useCallback(
        (item: IReqoreTimelineItem, index: number): boolean => {
          if (!item.collapsible) return false;
          if (isControlled) {
            return collapsedState![index] ?? item.isCollapsed ?? false;
          }
          return internalCollapsedStates[index] ?? item.isCollapsed ?? false;
        },
        [isControlled, collapsedState, internalCollapsedStates]
      );

      const getIsRangeExpanded = useCallback(
        (range: IReqoreTimelineCollapsedRange, index: number): boolean =>
          expandedRanges[index] ?? range.defaultExpanded ?? false,
        [expandedRanges]
      );

      const toggleRange = useCallback(
        (index: number, range: IReqoreTimelineCollapsedRange) => {
          const next = !getIsRangeExpanded(range, index);
          setExpandedRanges((prev) => ({ ...prev, [index]: next }));
          onRangeToggle?.(index, next);
        },
        [getIsRangeExpanded, onRangeToggle]
      );

      const getNestedCollapsed = useCallback(
        (item: IReqoreTimelineItem, key: string): boolean => {
          if (!item.collapsible) return false;
          return nestedCollapsedStates[key] ?? item.isCollapsed ?? false;
        },
        [nestedCollapsedStates]
      );

      const toggleNested = useCallback(
        (key: string, item: IReqoreTimelineItem, event: React.MouseEvent) => {
          event.stopPropagation();
          setNestedCollapsedStates((prev) => ({
            ...prev,
            [key]: !(prev[key] ?? item.isCollapsed ?? false),
          }));
        },
        []
      );

      // Flatten entries into the render sequence: normal items, plus a fold
      // marker per collapsed run (followed by its items when expanded). `isLast`
      // (the connector line) is computed over THIS flattened order so it never
      // breaks across an expanded run.
      type TRenderRow =
        | {
            kind: 'item';
            item: IReqoreTimelineItem;
            isCollapsed: boolean;
            onToggle: (event: React.MouseEvent) => void;
            key: string;
          }
        | {
            kind: 'run';
            range: IReqoreTimelineCollapsedRange;
            expanded: boolean;
            onToggle: () => void;
            key: string;
          };

      const rows: TRenderRow[] = [];
      items.forEach((entry, entryIndex) => {
        if (!isReqoreTimelineCollapsedRange(entry)) {
          rows.push({
            kind: 'item',
            item: entry,
            isCollapsed: getIsCollapsed(entry, entryIndex),
            onToggle: (event) => toggleCollapse(entryIndex, event),
            key: `i${entryIndex}`,
          });
          return;
        }
        // A folded run. Horizontal mode has no fold affordance — inline the items.
        const expanded = direction === 'horizontal' || getIsRangeExpanded(entry, entryIndex);
        if (direction === 'vertical') {
          rows.push({
            kind: 'run',
            range: entry,
            expanded,
            onToggle: () => toggleRange(entryIndex, entry),
            key: `r${entryIndex}`,
          });
        }
        if (expanded) {
          entry.collapsedItems.forEach((nested, nestedIndex) => {
            const nestedKey = `${entryIndex}-${nestedIndex}`;
            rows.push({
              kind: 'item',
              item: nested,
              isCollapsed: getNestedCollapsed(nested, nestedKey),
              onToggle: (event) => toggleNested(nestedKey, nested, event),
              key: `n${nestedKey}`,
            });
          });
        }
      });

      return (
        <StyledTimeline
          {...rest}
          ref={setRef}
          theme={theme}
          size={size}
          fluid={fluid}
          direction={direction}
          data-narrow={stacked || undefined}
          className={`${className || ''} reqore-timeline reqore-timeline-${direction}`}
          role='list'
        >
          {rows.map((row, rowIndex) => {
            const isLast = rowIndex === rows.length - 1;
            if (row.kind === 'run') {
              return (
                <CollapsedRunRenderer
                  key={row.key}
                  range={row.range}
                  isLast={isLast}
                  size={size}
                  baseTheme={baseTheme}
                  expanded={row.expanded}
                  spacing={resolvedSpacing}
                  stacked={stacked}
                  onToggle={row.onToggle}
                />
              );
            }
            // A normal item's downward connector goes dotted when the next
            // entry is a *folded* run — the dotted boundary reads as "hidden".
            // An expanded run reveals its items, so that line stays solid.
            const nextRow = rows[rowIndex + 1];
            const lineDashed =
              nextRow !== undefined && nextRow.kind === 'run' && !nextRow.expanded;
            return (
              <TimelineItemRenderer
                key={row.key}
                item={row.item}
                isLast={isLast}
                size={size}
                customTheme={customTheme}
                intent={intent}
                baseTheme={baseTheme}
                direction={direction}
                spacing={resolvedSpacing}
                isCollapsed={row.isCollapsed}
                lineDashed={lineDashed}
                stacked={stacked}
                onToggle={row.onToggle}
                onItemClick={handleItemClick}
                onKeyDown={handleKeyDown}
              />
            );
          })}
        </StyledTimeline>
      );
    }
  )
);

export default ReqoreTimeline;
