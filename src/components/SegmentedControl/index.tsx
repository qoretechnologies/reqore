import { getBadgeLength } from '../Tabs/list';
import { segmentCountBadge } from './countBadge';
import { useFoldMeasurement } from './useFoldMeasurement';
import { isUndefined, omitBy } from 'lodash';
import { lighten, mix } from 'polished';
import React, {
  forwardRef,
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useUpdateEffect } from 'react-use';
import { reqoreMedia } from '../../constants/breakpoints';
import { useMeasuredSize } from '../../hooks/useMeasuredSize';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import {
  CONTROL_HORIZONTAL_PADDING_FROM_SIZE,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  PILL_RADIUS_MODIFIER,
  RADIUS_FROM_SIZE,
  SIZE_TO_PX,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getColorFromMaybeString,
  getOpaqueColor,
  getPanelBackgroundColor,
  getPanelHairlineColor,
  getReadableAccentColor,
  getReadableColorFrom,
  getSecondaryTextColor,
  getThemePanelSurface,
} from '../../helpers/colors';
import { badgeNeedsAttention, foldToFitWithLabel, shortFoldLabel } from '../../helpers/fold';
import { getControlTextSize } from '../../helpers/typeScale';
import { calculateStringSizeInPixels } from '../../helpers/utils';
import { useReqoreProperty } from '../../hooks/useReqoreContext';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IReqoreReadOnly,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreFluid,
  IWithReqoreSize,
  TReqoreDataAttributes,
  TReqoreTooltipProp,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { IReqoreButtonProps, TReqoreBadge } from '../Button';
import ReqoreButton from '../Button';
import { IReqoreEffect, TReqoreHexColor } from '../Effect';
import ReqoreMenu from '../Menu';
import ReqoreMenuItem from '../Menu/item';
import { ReqorePopover } from '../Popover';

export interface IReqoreSegmentedControlItem {
  /** Unique value used for selection tracking */
  value: string;
  /** Display label text */
  label?: string | number;
  /** Left icon */
  icon?: IReqoreIconName;
  /** Right icon */
  rightIcon?: IReqoreIconName;
  /** Per-item disabled state */
  disabled?: boolean;
  /** Tooltip for this segment */
  tooltip?: TReqoreTooltipProp;
  /** Per-item intent override when selected */
  activeIntent?: TReqoreIntent;
  /** Per-item effect override */
  effect?: IReqoreEffect;
  /** Badge content on the segment */
  badge?: TReqoreBadge | TReqoreBadge[];
  /**
   * More props for the segment's `ReqoreButton`: `data-*` (a `data-track-click` for analytics),
   * `aria-*` (an `aria-label` for an icon-only segment), `id`, `className` (merged), `style`,
   * `leftIconProps`, … They go under the control's own, so the segments stay a radio group
   * that the control runs: the selection handler, `role`, `aria-checked`, `tabIndex`,
   * `disabled` and the selected look are the control's, and the item's own `icon`,
   * `rightIcon`, `badge`, `tooltip` and `effect` win when set. A segment folded into the
   * "More" menu passes them to its menu item.
   */
  props?: TReqoreSegmentedControlItemProps;
}

/** What a segment's `props` may hold (see `IReqoreSegmentedControlItem.props`). */
export type TReqoreSegmentedControlItemProps = Omit<
  Partial<IReqoreButtonProps>,
  'onClick' | 'role' | 'tabIndex' | 'aria-checked' | 'label' | 'children'
> &
  TReqoreDataAttributes;

export interface IReqoreSegmentedControlProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    IWithReqoreSize,
    IWithReqoreEffect,
    IReqoreDisabled,
    IReqoreReadOnly,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreFluid {
  /** Array of segment items */
  items: IReqoreSegmentedControlItem[];
  /** Currently selected value (controlled mode) */
  value?: string;
  /** Initial value for uncontrolled mode */
  defaultValue?: string;
  /** Change handler, receives the new value */
  onChange?: (value: string | undefined) => void;
  /** No border on container */
  flat?: boolean;
  /** Fully rounded corners */
  pill?: boolean;
  /** Allow deselecting by clicking active item */
  allowDeselect?: boolean;
  /**
   * The whole control is the size's height — as tall as a button or an input of the same
   * `size` beside it — and its items are that much shorter inside the frame. Off (the
   * default), each item is the size's height and the frame adds its padding and border
   * around them, so a `small` control stands 8px taller than the `small` controls in its
   * toolbar.
   */
  fitSize?: boolean;
  /** Intent applied to the selected item */
  activeIntent?: TReqoreIntent;
  /**
   * Label shown on the overflow ("More") button that appears when the control
   * runs out of horizontal space and folds trailing items into a menu. Defaults
   * to `'More'` — override to translate. When a hidden item is currently
   * selected, its own label wins over this default so the selection stays
   * visible.
   *
   * A function is given the items folded into the menu and names them, so the button
   * says what it holds rather than a bare "More": `(items) => `${items[0].label} +${items.length - 1}``.
   * The control folds against the width of the label it returns, so keep it about one
   * segment wide: a label listing every folded item is as wide as they are, and folding
   * them then makes no room (everything ends up folded).
   */
  overflowLabel?: TReqoreSegmentedControlOverflowLabel;
  /**
   * Keep every segment at its own width and fold the ones that do not fit into "More".
   * The control takes the room its parent gives it (a toolbar slot that is
   * `flex: 1 1 0; min-width: 0`) and folds against THAT width, not its own, so what it
   * draws never feeds back into what it measures; and it folds on the segments' measured
   * widths, badges included, rather than on an estimate of their labels. `fluid`
   * stretches the segments to fill the width instead, and folds on the estimate. A narrower
   * slot or a resized overflow button refits on the next frame. A wider slot restores a segment
   * after settling with 16 spare pixels. Numeric badges reserve space for three digits and a compact suffix.
   */
  foldToFit?: boolean;
  /** Show the original numeric badges at their natural width. By default counts above 999 are
   * abbreviated (1.2k, 15k, 1.2M), with the exact count in the badge's name and tooltip. */
  exactCounts?: boolean;
  /** Override width for testing responsive behavior */
  _testWidth?: number;
}

/**
 * The colours of a control drawn on the surfaces a theme names (`theme.panel`).
 *
 * Derived from `theme.main`, the chosen segment's thumb is the page's own colour and its track a
 * shade lighter. A panel sits a step above the page, so on a dark panel the thumb was darker
 * than its track and as dark as the panel around it, the chosen words were drawn exactly as the
 * others, and the control read as nothing chosen. On named surfaces:
 *
 * - the track is the button surface (`theme.buttons.main`, else a step off the panel), edged
 *   with the panel hairline, as every control on a panel is;
 * - the thumb is a step lighter than the track, a raised segment on a dark theme and on a light
 *   one, and its edge stands 3:1 against the track (WCAG 1.4.11): the hairline pushed until it
 *   reads, or the chosen segment's intent in a colour that reads (a filter that narrows),
 *   whose words are then that intent made readable on the thumb (on a light theme they were
 *   tinted towards white, as a transparent button's words are on a dark one);
 * - the other segments' words are the secondary grey (`theme.text.secondary` where it reads,
 *   else the text colour mixed 70% into the track), so the chosen one is the bright one.
 */
export interface IReqoreSegmentedControlSurfaces {
  track: TReqoreHexColor;
  trackEdge: TReqoreHexColor;
  divider: TReqoreHexColor;
  thumb: TReqoreHexColor;
  thumbEdge: TReqoreHexColor;
  /** The chosen segment's words, when it has an intent. */
  chosenText?: TReqoreHexColor;
  otherText: TReqoreHexColor;
}

/** The thumb's step above its track. */
const THUMB_STEP = 0.1;
/** What the thumb's edge stands against the track. */
const THUMB_EDGE_CONTRAST = 3;
/** What the chosen segment's words in its intent stand against the thumb. */
const CHOSEN_TEXT_CONTRAST = 4.5;

/**
 * `IReqoreSegmentedControlSurfaces` for a control on `theme`, or `undefined` when the theme names
 * no panel surface or the control's surface is its own (a `customTheme` main or an `intent`, given
 * or inherited): such a control keeps the look derived from `main`.
 */
export const getSegmentedControlSurfaces = (
  theme: IReqoreTheme,
  chosenIntent?: TReqoreIntent
): IReqoreSegmentedControlSurfaces | undefined => {
  if (!getThemePanelSurface(theme)?.main) {
    return undefined;
  }

  const buttons = theme.buttons?.main
    ? getColorFromMaybeString(theme, theme.buttons.main)
    : undefined;
  const track = getOpaqueColor(
    buttons ?? changeLightness(getPanelBackgroundColor(theme), 0.03)
  );
  const hairline = getPanelHairlineColor(theme);
  const intentColor = chosenIntent ? theme.intents?.[chosenIntent] : undefined;
  const thumb = lighten(THUMB_STEP, track) as TReqoreHexColor;

  return {
    track,
    trackEdge: hairline,
    divider: hairline,
    thumb,
    thumbEdge: getReadableAccentColor(intentColor ?? hairline, track, THUMB_EDGE_CONTRAST),
    chosenText: intentColor
      ? getReadableAccentColor(intentColor, thumb, CHOSEN_TEXT_CONTRAST)
      : undefined,
    otherText:
      getSecondaryTextColor({ text: theme.text, main: track }) ??
      (mix(0.7, getReadableColorFrom(track), track) as TReqoreHexColor),
  };
};

interface IStyledSegmentedControlProps {
  theme: IReqoreTheme;
  size: TSizes;
  flat?: boolean;
  pill?: boolean;
  fluid?: boolean;
  foldToFit?: boolean;
  disabled?: boolean;
  surfaces?: IReqoreSegmentedControlSurfaces;
}

interface IStyledIndicatorProps {
  theme: IReqoreTheme;
  size: TSizes;
  pill?: boolean;
  animate?: boolean;
  surfaces?: IReqoreSegmentedControlSurfaces;
}

const CONTAINER_PADDING = 3;
const UNFOLD_SPARE_PX = 16;

const StyledSegmentedControl = styled.div<IStyledSegmentedControlProps>`
  display: inline-flex;
  align-items: center;
  position: relative;
  box-sizing: border-box;
  padding: ${CONTAINER_PADDING}px;
  background-color: ${({ theme, surfaces }) =>
    surfaces?.track ?? changeLightness(theme.main, 0.03)};
  border: ${({ theme, flat, surfaces }) =>
    !flat ? `1px solid ${surfaces?.trackEdge ?? changeLightness(theme.main, 0.07)}` : 'none'};
  border-radius: ${({ size, pill }) =>
    `${RADIUS_FROM_SIZE[size] * (pill ? PILL_RADIUS_MODIFIER : 1) + 1}px`};
  width: ${({ fluid }) => (fluid ? '100%' : undefined)};
  max-width: ${({ foldToFit }) => (foldToFit ? '100%' : undefined)};
  overflow: hidden;
  gap: 0;

  /* Reserve the same space for 999 and 1.2M, including the wider suffix in the label's own font. */
  ${({ foldToFit }) =>
    foldToFit &&
    css`
      .reqore-segment-count .reqore-tag-content > * {
        box-sizing: content-box;
        inline-size: calc(3ch + 1em);
        flex: none;
        padding-inline: 0;
        font-variant-numeric: tabular-nums;
      }
    `}

  ${({ disabled }) =>
    disabled &&
    css`
      opacity: 0.5;
      pointer-events: none;
    `}
`;

/**
 * The room a `foldToFit` control is given: as wide as its parent allows, never wider.
 *
 * One grid track of `minmax(0, max-content)` rather than a flex box, for what the slot reports
 * about itself. Its max-content width is the whole control, so a parent sized to its content
 * still draws every segment that fits. Its minimum is the control fully folded (one "More" with the
 * chosen segment's label, `foldedFloor`), not the full row of segments a flex box passed up. A panel's
 * narrow title bar gives the title its claim and the actions "at least what their controls
 * cannot do without", and with the full row as that floor the title was left 0px wide.
 */
const StyledFoldSlot = styled.div`
  display: grid;
  grid-template-columns: minmax(0, max-content);
  width: 100%;
  min-width: 0;
`;

const StyledSegmentedControlIndicator = styled.div<IStyledIndicatorProps>`
  position: absolute;
  top: ${CONTAINER_PADDING}px;
  bottom: ${CONTAINER_PADDING}px;
  left: 0;
  box-sizing: border-box;
  background-color: ${({ theme, surfaces }) => surfaces?.thumb ?? theme.main};
  border: ${({ surfaces }) => (surfaces ? `1px solid ${surfaces.thumbEdge}` : undefined)};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06);
  border-radius: ${({ size, pill }) =>
    `${RADIUS_FROM_SIZE[size] * (pill ? PILL_RADIUS_MODIFIER : 1)}px`};
  z-index: 0;
  pointer-events: none;

  ${({ animate }) =>
    animate
      ? css`
          transition: transform 0.2s ease-out, width 0.2s ease-out;
        `
      : undefined}
`;

const StyledItemWrapper = styled.div<{
  $pinToEnd?: boolean;
  isSelected?: boolean;
  isBeforeSelected?: boolean;
  isLast?: boolean;
  theme: IReqoreTheme;
  fluid?: boolean;
  surfaces?: IReqoreSegmentedControlSurfaces;
}>`
  /* Keep the open menu's trigger in view while the slot's ResizeObserver refolds the row. */
  position: ${({ $pinToEnd }) => ($pinToEnd ? 'sticky' : 'relative')};
  inset-inline-end: ${({ $pinToEnd }) => ($pinToEnd ? 0 : undefined)};
  z-index: 1;
  display: flex;
  flex: ${({ fluid }) => (fluid ? '1 1 0' : '0 0 auto')};

  &::after {
    content: '';
    position: absolute;
    right: 0;
    top: 20%;
    height: 60%;
    width: 1px;
    background-color: ${({ theme, surfaces }) =>
      surfaces?.divider ?? changeLightness(theme.main, 0.1)};
    transition: opacity 0.15s ease-out;
    opacity: ${({ isSelected, isBeforeSelected, isLast }) =>
      isSelected || isBeforeSelected || isLast ? 0 : 1};
  }

  /* On named surfaces the segments not chosen say their words in the secondary grey (their
     icons follow, they inherit the colour), so the chosen one is the bright one. Under the
     pointer a segment takes the button's own hover colour; where nothing hovers (a finger) it
     stays grey, also on the segment a tap left \`:hover\` on. The class twice weighs as much as
     \`:not(:hover)\`, so both win over the button's own colour alike. */
  ${({ surfaces, isSelected }) =>
    surfaces &&
    !isSelected &&
    css`
      @media ${reqoreMedia.hover} {
        .reqore-segmented-control-item:not(:hover) {
          color: ${surfaces.otherText};
        }
      }

      @media not all and ${reqoreMedia.hover} {
        .reqore-segmented-control-item.reqore-segmented-control-item {
          color: ${surfaces.otherText};
        }
      }
    `}

  /* ...and a chosen segment with an intent says it in a colour that reads on the thumb, under
     the pointer too. */
  ${({ surfaces, isSelected }) =>
    surfaces?.chosenText &&
    isSelected &&
    css`
      && .reqore-segmented-control-item {
        color: ${surfaces.chosenText};
      }

      @media ${reqoreMedia.hover} {
        && .reqore-segmented-control-item:hover {
          color: ${surfaces.chosenText};
        }
      }
    `}
`;

/**
 * Estimate the pixel width of a segment item based on its content.
 * Same approach as Tabs: calculates width from label text size, icons, badges, and padding.
 */
export const estimateItemWidth = (
  item: IReqoreSegmentedControlItem,
  itemSize: TSizes = 'normal',
  theme?: IReqoreTheme
): number => {
  const hPad = CONTROL_HORIZONTAL_PADDING_FROM_SIZE[itemSize];
  let width = hPad * 2;

  if (item.label) {
    width += calculateStringSizeInPixels(
      item.label.toString(),
      getControlTextSize(theme, itemSize)
    );
  }

  if (item.icon ?? item.props?.icon) {
    width += ICON_FROM_SIZE[itemSize] + PADDING_FROM_SIZE[itemSize] / 2;
  }

  if (item.rightIcon ?? item.props?.rightIcon) {
    width += ICON_FROM_SIZE[itemSize] + PADDING_FROM_SIZE[itemSize] / 2;
  }

  // The count beside a label ("Failing 3") is part of the segment: left out, a `fluid` control
  // (and the first frame before measuring) folded too late and cut its last segment in half.
  width += getBadgeLength(item.badge ?? item.props?.badge, itemSize, theme);

  return width;
};

/**
 * Calculate the total estimated width of all items including gaps.
 * Mirrors the Tabs `getTabsLength` approach.
 */
const MORE_KEY = '__more__';

/** The overflow button's label: fixed, or worded from the items folded into it. */
export type TReqoreSegmentedControlOverflowLabel =
  | string
  | ((folded: IReqoreSegmentedControlItem[]) => string);

/** The overflow button's label for the items folded into it (`overflowLabel`): a function's in
 *  its short form ("+3") when the row does not fit with it in full. */
export const getOverflowLabel = (
  overflowLabel: TReqoreSegmentedControlOverflowLabel = 'More',
  folded: IReqoreSegmentedControlItem[],
  short = false
): string =>
  typeof overflowLabel === 'function'
    ? short
      ? shortFoldLabel(folded)
      : overflowLabel(folded)
    : overflowLabel;

type TSegmentBadge = IReqoreSegmentedControlItem['badge'];

/** What a badge draws, as far as its width goes. A count in a folding row has the same
 *  room whatever its digits, so a live count does not ask for a new measurement at every step. */
const badgeKey = (badge: TSegmentBadge): string =>
  (Array.isArray(badge) ? badge : [badge])
    .map((entry) => {
      if (typeof entry !== 'object' || entry === null) return String(entry ?? '');
      return entry.className?.includes('reqore-segment-count')
        ? '000'
        : [entry.label ?? '', entry.icon ?? '', entry.rightIcon ?? ''].join('/');
    })
    .join(',');

/** A segment by all that decides its width: one drawn with another label or count is not measured. */
const segmentKey = (item: IReqoreSegmentedControlItem, badge: TSegmentBadge): string =>
  [
    item.value,
    item.label ?? '',
    item.icon ?? item.props?.icon ?? '',
    item.rightIcon ?? item.props?.rightIcon ?? '',
    badgeKey(badge),
  ].join('|');
const moreKey = (label: string | number, badge?: TSegmentBadge) =>
  `${MORE_KEY}:${label}|${badgeKey(badge)}`;

/** What the fold is worked out on: each segment's width by value, and the overflow button's. */
interface IFoldWidths {
  segments: Record<string, number>;
  more: (label: string | number, badge?: TSegmentBadge) => number;
}

const getItemsLength = (
  items: (IReqoreSegmentedControlItem | IReqoreSegmentedControlItem[])[],
  widths: IFoldWidths,
  selectedValue?: string,
  overflowLabel: TReqoreSegmentedControlOverflowLabel = 'More',
  badgeOf?: (value: string) => TSegmentBadge,
  shortOverflow = false
): number =>
  items.reduce((len, item) => {
    if (Array.isArray(item)) {
      // the chosen segment lends "More" its label and its count when it is folded
      const chosen = item.find((folded) => folded.value === selectedValue);
      const label = chosen?.label ?? getOverflowLabel(overflowLabel, item, shortOverflow);
      return len + widths.more(label, chosen && badgeOf?.(chosen.value));
    }

    return len + widths.segments[item.value];
  }, 0);

/**
 * Move items from the end into a "More" group until the row fits the available space
 * (`foldToFitWithLabel`, shared with Tabs). The chosen segment and one whose count needs
 * attention fold last, so where the reader is and what needs them stay on screen; the plain
 * ones fold behind a function `overflowLabel` ("Never run +2"), in its short form ("+3") when
 * that does not fit. A chosen segment folds, and lends its label to "More", only when nothing
 * else can.
 */
const getTransformedItems = (
  items: (IReqoreSegmentedControlItem | IReqoreSegmentedControlItem[])[],
  availableWidth: number,
  widths: IFoldWidths,
  selectedValue?: string,
  overflowLabel: TReqoreSegmentedControlOverflowLabel = 'More',
  badgeOf?: (value: string) => TSegmentBadge,
  previousVisible = items.length
): { arranged: (IReqoreSegmentedControlItem | IReqoreSegmentedControlItem[])[]; short: boolean } => {
  if (!availableWidth) {
    return { arranged: items, short: false };
  }

  return foldToFitWithLabel(
    items as IReqoreSegmentedControlItem[],
    (arranged, short) => {
      const shown = arranged.length - Number(Array.isArray(arranged[arranged.length - 1]));
      const spare = shown > previousVisible ? UNFOLD_SPARE_PX : 0;
      const width = getItemsLength(
        arranged, widths, selectedValue, overflowLabel, badgeOf, short
      );
      return width + spare > availableWidth;
    },
    (item) => item.value === selectedValue || badgeNeedsAttention(item.badge),
    typeof overflowLabel === 'function'
  );
};

const ReqoreSegmentedControl = memo(
  forwardRef<HTMLDivElement, IReqoreSegmentedControlProps>(
    (
      {
        items,
        value,
        defaultValue,
        onChange,
        size = 'normal',
        flat,
        pill,
        allowDeselect,
        fitSize,
        activeIntent,
        disabled,
        readOnly,
        intent,
        customTheme,
        inheritCustomTheme,
        fluid,
        className,
        overflowLabel = 'More',
        foldToFit,
        exactCounts,
        _testWidth,
        ...rest
      },
      ref
    ) => {
      const animations = useReqoreProperty('animations');
      // Folding to fit keeps every segment at its own width, so `fluid` does not stretch them.
      const stretch = fluid && !foldToFit;
      // fitSize: the frame (its padding and its 1px border, top and bottom) comes out of
      // the items, so the control as a whole is the size's height.
      const fittedItemHeight = SIZE_TO_PX[size] - 2 * (CONTAINER_PADDING + (flat ? 0 : 1));
      const fittedItemStyle = useMemo(
        () => ({
          height: fittedItemHeight,
          minHeight: fittedItemHeight,
          maxHeight: fittedItemHeight,
        }),
        [fittedItemHeight]
      );
      const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);

      const [_value, _setValue] = useState<string | undefined>(
        value ?? defaultValue ?? items[0]?.value
      );

      const badgeProps = useMemo(
        () => new Map(items.map((item) => {
          const original = item.badge ?? item.props?.badge;
          const badge = exactCounts ? original : segmentCountBadge(original);
          // Share the segment's existing padding with the reserved digits in a folding row.
          const compact = item.props?.compact ?? (foldToFit && badge !== original ? true : undefined);
          return [item.value, { badge, compact }] as const;
        })),
        [items, exactCounts, foldToFit]
      );

      const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
      const wrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});
      const containerRef = useRef<HTMLDivElement>(null);
      const [measureRef, { width: measuredWidth }] = useMeasuredSize<HTMLDivElement>();
      /* One ref for as long as the caller's ref is the same: an arrow made in the render was a new ref every time, so
         React called it with null and then the node on every render, and the measure set its state twice for
         nothing. */
      const setContainerRef = useCallback(
        (node: HTMLDivElement | null) => {
          (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          measureRef(node);
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
          }
        },
        [measureRef, ref]
      );
      const [indicatorStyle, setIndicatorStyle] = useState<{
        left: number;
        width: number;
      }>({ left: 0, width: 0 });
      // The indicator as last set, to set it only when it moves.
      const indicatorDrawn = useRef(indicatorStyle);

      // foldToFit: the room the slot is given, and each segment's width as drawn.
      const slotRef = useRef<HTMLDivElement>(null);
      const { measurement, observeSegments } = useFoldMeasurement(
        slotRef, !!foldToFit && !!items?.length
      );
      const previousFit = useRef<{ visible: number; content: string }>();
      // The frame's padding and border come out of the room the segments have.
      const frameWidth = 2 * (CONTAINER_PADDING + (flat ? 0 : 1));

      // Only constrain width when fluid (container has fixed width from parent),
      // folding to fit (the slot's width) or when _testWidth is explicitly provided
      // for testing. Other containers grow to fit their content, so overflow never applies.
      const availableWidth =
        _testWidth ||
        (foldToFit ? Math.max(0, measurement.slot - frameWidth) : fluid ? measuredWidth : 0);

      // Sync controlled value
      useUpdateEffect(() => {
        if (value !== undefined) {
          _setValue(value);
        }
      }, [value]);

      const badgeOf = useCallback((itemValue: string) => badgeProps.get(itemValue)?.badge, [badgeProps]);
      const segmentKeys = useMemo(
        () => new Map(items.map((item) => [item.value, segmentKey(item, badgeOf(item.value))])),
        [items, badgeOf]
      );

      // What the row holds: every segment, and whether its count keeps it on screen (it folds last).
      const content = useMemo(
        () =>
          items
            .map((item) => `${segmentKeys.get(item.value)}${badgeNeedsAttention(item.badge) ? '!' : ''}`)
            .join(),
        [items, segmentKeys]
      );

      const [foldOpen, setFoldOpen] = useState(false);

      // A segment not drawn yet (and every one in a fluid control) is costed by an estimate, with
      // the badge the button displays. The overflowLabel callback still gets the caller's items.
      const estimates = useMemo(() => {
        const segments: Record<string, number> = {};
        for (const item of items) {
          segments[item.value] = estimateItemWidth(
            { ...item, badge: badgeOf(item.value) }, size, theme
          );
        }
        return {
          segments,
          more: (label: string | number, badge?: TSegmentBadge) =>
            estimateItemWidth({ value: MORE_KEY, label, badge, icon: 'ArrowDownSLine' }, size, theme),
        };
      }, [items, badgeOf, size, theme]);

      const fitWidths = useMemo<IFoldWidths>(() => {
        if (!foldToFit) return estimates;
        const { widths } = measurement;
        const segments: Record<string, number> = {};
        for (const { value: itemValue } of items) {
          segments[itemValue] =
            widths[segmentKeys.get(itemValue)!] || estimates.segments[itemValue];
        }
        return {
          segments,
          // An overflow label never drawn costs nothing, so the row that wants it is drawn with it
          // and measured before the paint. Costed by an estimate it could be refused for good: an
          // estimate too wide is only corrected by drawing the label. An open menu keeps its row.
          more: (label, badge) => {
            const drawn = widths[moreKey(label, badge)];
            return drawn || (drawn === undefined && !foldOpen ? 0 : estimates.more(label, badge));
          },
        };
      }, [items, segmentKeys, estimates, foldToFit, foldOpen, measurement.widths]);

      // foldToFit: the narrowest the control can be drawn whole, everything folded into one "More"
      // that carries the chosen segment's label ("All 2"). The slot never goes below it: a squeezed
      // parent otherwise took the slot to a few pixels and the control to an empty rail. It is the
      // same before and after that row is drawn, or a parent that wraps on it would lay out in two
      // ways; only a row drawn wider than its estimate raises it.
      const foldedFloor = useMemo(() => {
        if (!foldToFit) return undefined;
        const whole = (widths: IFoldWidths) =>
          getItemsLength(
            [items as IReqoreSegmentedControlItem[]], widths, _value, overflowLabel, badgeOf, true
          );
        return Math.ceil(Math.max(whole(estimates), whole(fitWidths)) + frameWidth);
      }, [foldToFit, items, _value, overflowLabel, badgeOf, frameWidth, estimates, fitWidths]);

      const { arranged: transformedItems, short: shortOverflow } = useMemo(
        () =>
          getTransformedItems(
            items, availableWidth, fitWidths, _value, overflowLabel, badgeOf,
            // The unfolding margin is for a row whose room changes. One that got other segments or
            // labels, or a count that needs attention (its data came in), is fitted as a new row is.
            foldToFit && previousFit.current?.content === content
              ? previousFit.current.visible
              : undefined
          ),
        [items, content, availableWidth, _value, overflowLabel, badgeOf, foldToFit, fitWidths]
      );

      // Keep choices already offered in an open menu there until it closes. A wider slot
      // must not move a pressed choice (or unmount its trigger) before the click. A narrower
      // slot can fold more choices; append them below those the pointer could be over.
      const offeredValues = useRef(new Set<string>());
      const { visibleItems, hiddenItems } = useMemo(() => {
        const visible = transformedItems.filter(
          (item): item is IReqoreSegmentedControlItem => !Array.isArray(item)
        );
        const folded =
          transformedItems.find((item): item is IReqoreSegmentedControlItem[] =>
            Array.isArray(item)
          ) ?? [];
        if (!foldToFit) return { visibleItems: visible, hiddenItems: folded };
        if (!foldOpen) {
          // Folded on an estimate: drawn beside the row for the one pass that measures it, before
          // the paint. An estimate too wide otherwise kept a segment folded with room to spare.
          const unmeasured = folded.filter(
            (item) => measurement.widths[segmentKeys.get(item.value)!] === undefined
          );
          return {
            visibleItems: unmeasured.length
              ? items.filter((item) => visible.includes(item) || unmeasured.includes(item))
              : visible,
            hiddenItems: folded,
          };
        }

        const offered = offeredValues.current;
        const byValue = new Map(items.map((item) => [item.value, item]));
        const retained = Array.from(offered, (value) => byValue.get(value)).filter(
          (item): item is IReqoreSegmentedControlItem => item !== undefined
        );
        return {
          visibleItems: visible.filter((item) => !offered.has(item.value)),
          hiddenItems: [...retained, ...folded.filter((item) => !offered.has(item.value))],
        };
      }, [transformedItems, foldToFit, foldOpen, items, segmentKeys, measurement.widths]);

      // Record the committed menu order, including choices added by a later resize. Remember
      // values only: labels and disabled states stay live, and removed items disappear.
      useLayoutEffect(() => {
        if (foldToFit) offeredValues.current = new Set(hiddenItems.map((item) => item.value));
      }, [foldToFit, hiddenItems]);

      const hasOverflow = hiddenItems.length > 0;

      // The selected segment, when it is folded into the "More" dropdown
      const hiddenSelectedItem = useMemo(
        () =>
          hasOverflow && _value
            ? hiddenItems.find((item) => item.value === _value)
            : undefined,
        [hasOverflow, _value, hiddenItems]
      );
      const isSelectedHidden = !!hiddenSelectedItem;
      const hiddenSelectedIntent = hiddenSelectedItem
        ? hiddenSelectedItem.activeIntent || activeIntent
        : undefined;
      // The chosen segment's intent, wherever it is drawn, for the thumb's edge.
      const chosenIntent = isSelectedHidden
        ? hiddenSelectedIntent
        : items.find((item) => item.value === _value)?.activeIntent || activeIntent;
      const surfaces = useMemo(
        () => getSegmentedControlSurfaces(theme, chosenIntent),
        [theme, chosenIntent]
      );

      // Get the label for the "More" button
      const moreLabel =
        hiddenSelectedItem?.label ?? getOverflowLabel(overflowLabel, hiddenItems, shortOverflow);
      // A fold in its short form ("+4") keeps its label in full as its name: what a screen reader
      // reads is what the fold holds, not how many.
      const fullMoreLabel = hiddenSelectedItem?.label ?? getOverflowLabel(overflowLabel, hiddenItems);
      const moreName = fullMoreLabel !== moreLabel ? String(fullMoreLabel) : undefined;
      const moreBoxKey = moreKey(moreLabel, hiddenSelectedItem && badgeOf(hiddenSelectedItem.value));

      // Calculate indicator position. A selected segment folded into "More" is marked where it
      // is drawn — on "More", which carries its label — the same way a visible one is marked.
      useLayoutEffect(() => {
        if (!_value) {
          return;
        }

        const selectedWrapper = wrapperRefs.current[isSelectedHidden ? MORE_KEY : _value];
        const container = containerRef.current;

        if (selectedWrapper && container) {
          const containerRect = container.getBoundingClientRect();
          const itemRect = selectedWrapper.getBoundingClientRect();
          // The rects are the DRAWN boxes, so a transformed ancestor scales them. A modal
          // opens with a zoom from scale(0.5) and the control measures itself during it:
          // the highlight came out about half as wide as its item and stayed that way,
          // because a transform changes no layout size, so nothing measured again once the
          // zoom ended. Dividing by the drawn-to-layout ratio gives layout pixels at any
          // scale. `offsetWidth` is rounded to a whole pixel, so a difference under 1px is
          // that rounding, not a transform, and the rects are used as they are.
          const layoutWidth = container.offsetWidth;
          const scale =
            layoutWidth && containerRect.width && Math.abs(containerRect.width - layoutWidth) >= 1
              ? containerRect.width / layoutWidth
              : 1;
          const next = {
            // From the container's PADDING edge, which is where an absolutely positioned
            // child's `left: 0` sits: the border-box rect plus the border (`clientLeft`,
            // 0 when `flat`). Measured from the border edge and corrected by the padding
            // instead, the highlight landed `padding - border` px left of its item — 2px
            // with a border, 3px without — on every control since the component shipped.
            left: (itemRect.left - containerRect.left) / scale - container.clientLeft,
            width: itemRect.width / scale,
          };
          // Only when it moved: a page hands its items as a new list each render, and a new
          // object every time was an update for nothing. Compared before asking:
          // an update that hands back the same state is still an update React has to schedule.
          if (
            indicatorDrawn.current.left !== next.left ||
            indicatorDrawn.current.width !== next.width
          ) {
            indicatorDrawn.current = next;
            setIndicatorStyle(next);
          }
        }
      }, [_value, items, isSelectedHidden, visibleItems, measuredWidth, moreLabel]);

      // Apply the unfolding margin to a fit that reached the screen. A provisional estimate
      // refined in a layout effect before paint must not stop another segment from fitting.
      useLayoutEffect(() => {
        if (!foldToFit || !availableWidth) {
          previousFit.current = undefined;
          return undefined;
        }
        const frame = requestAnimationFrame(() => {
          previousFit.current = { visible: visibleItems.length, content };
        });
        return () => cancelAnimationFrame(frame);
      }, [foldToFit, availableWidth, visibleItems.length, content]);

      useLayoutEffect(() => {
        if (!foldToFit) return;
        const boxes = new Map<HTMLElement, string>();
        for (const { value } of visibleItems) {
          const box = wrapperRefs.current[value];
          if (box) boxes.set(box, segmentKeys.get(value)!);
        }
        const trigger = hasOverflow ? wrapperRefs.current[MORE_KEY] : null;
        if (trigger) boxes.set(trigger, moreBoxKey);
        observeSegments(boxes, trigger);
      }, [foldToFit, visibleItems, segmentKeys, hasOverflow, moreBoxKey, observeSegments]);

      const handleSelect = useCallback(
        (itemValue: string) => {
          if (disabled || readOnly) {
            return;
          }

          if (allowDeselect && itemValue === _value) {
            _setValue(undefined);
            onChange?.(undefined);
            return;
          }

          _setValue(itemValue);
          onChange?.(itemValue);
        },
        [_value, onChange, allowDeselect, disabled, readOnly]
      );

      const enabledItems = useMemo(
        () => items.filter((item) => !item.disabled),
        [items]
      );

      const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
          if (disabled || readOnly || enabledItems.length === 0) {
            return;
          }

          const currentIndex = enabledItems.findIndex(
            (i) => i.value === _value
          );
          let nextIndex: number | undefined;

          switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
              nextIndex = (currentIndex + 1) % enabledItems.length;
              break;
            case 'ArrowLeft':
            case 'ArrowUp':
              nextIndex =
                (currentIndex - 1 + enabledItems.length) % enabledItems.length;
              break;
            case 'Home':
              nextIndex = 0;
              break;
            case 'End':
              nextIndex = enabledItems.length - 1;
              break;
            default:
              return;
          }

          e.preventDefault();
          const nextItem = enabledItems[nextIndex];
          handleSelect(nextItem.value);
          itemRefs.current[nextItem.value]?.focus();
        },
        [enabledItems, _value, handleSelect, disabled, readOnly]
      );

      const selectedVisibleIndex = useMemo(
        () => visibleItems.findIndex((item) => item.value === _value),
        [visibleItems, _value]
      );

      // The "More" button and its list, kept from one render to the next: the popover is a memo
      // component, and a new object each render would draw it again for nothing.
      const moreButtonProps = useMemo(
        () => ({
          icon: 'ArrowDownSLine' as IReqoreIconName,
          flat: true,
          transparent: true,
          size,
          pill,
          fluid: stretch,
          // Exactly what a visible selected segment gets: it is the same state. An
          // `active` (filled) "More" drew one selection two ways.
          intent: hiddenSelectedIntent,
          // ...and its count: a folded "Drafts 1" still says how many
          ...(hiddenSelectedItem && badgeProps.get(hiddenSelectedItem.value)),
          customTheme:
            isSelectedHidden && !hiddenSelectedIntent
              ? { main: getReadableColorFrom(theme.main, undefined, undefined, undefined, theme.originalMain) }
              : customTheme,
          className: 'reqore-segmented-control-item reqore-segmented-control-more',
          label: moreLabel,
          'aria-label': moreName,
          style: fitSize ? fittedItemStyle : undefined,
        }),
        [
          size,
          pill,
          stretch,
          hiddenSelectedIntent,
          hiddenSelectedItem,
          badgeProps,
          isSelectedHidden,
          theme.main,
          customTheme,
          moreLabel,
          moreName,
          fitSize,
          fittedItemStyle,
        ]
      );

      // One handler for every folded segment: the menu item hands back its `itemId`, the segment's value.
      const handleOverflowItemClick = useCallback(
        (_event: unknown, itemId?: string, closePopover?: () => void) => {
          if (itemId !== undefined) handleSelect(itemId);
          closePopover?.();
        },
        [handleSelect]
      );

      const moreMenu = useMemo(
        () => (
          <ReqoreMenu customTheme={customTheme}>
            {hiddenItems.map((overflowItem) => (
              <ReqoreMenuItem
                {...overflowItem.props}
                key={overflowItem.value}
                {...omitBy(
                  {
                    icon: overflowItem.icon,
                    rightIcon: overflowItem.rightIcon,
                    // a folded "Healthy 3" keeps its count
                    badge: badgeProps.get(overflowItem.value)?.badge,
                  },
                  isUndefined
                )}
                disabled={overflowItem.disabled}
                selected={overflowItem.value === _value}
                intent={
                  overflowItem.value === _value
                    ? overflowItem.activeIntent || activeIntent
                    : undefined
                }
                itemId={overflowItem.value}
                onClick={handleOverflowItemClick}
              >
                {overflowItem.label}
              </ReqoreMenuItem>
            ))}
          </ReqoreMenu>
        ),
        [customTheme, hiddenItems, _value, activeIntent, handleOverflowItemClick, badgeProps]
      );

      if (!items || items.length === 0) {
        return null;
      }

      const control = (
        <StyledSegmentedControl
          {...rest}
          ref={setContainerRef}
          theme={theme}
          surfaces={surfaces}
          size={size}
          flat={flat}
          pill={pill}
          fluid={stretch}
          foldToFit={foldToFit}
          disabled={disabled}
          role='radiogroup'
          onKeyDown={handleKeyDown}
          className={`${className || ''} reqore-segmented-control`}
        >
          {_value && (selectedVisibleIndex >= 0 || isSelectedHidden) && (
            <StyledSegmentedControlIndicator
              className='reqore-segmented-control-indicator'
              theme={theme}
              surfaces={surfaces}
              size={size}
              pill={pill}
              animate={animations.buttons !== false}
              style={{
                transform: `translateX(${indicatorStyle.left}px)`,
                width: `${indicatorStyle.width}px`,
              }}
            />
          )}
          {visibleItems.map((item, index) => {
            const isSelected = item.value === _value;
            const isBeforeSelected =
              index === (isSelectedHidden ? visibleItems.length : selectedVisibleIndex) - 1;
            const isLastVisible =
              index === visibleItems.length - 1 && !hasOverflow;
            const itemDisabled = disabled || item.disabled;
            const selectedItemIntent = item.activeIntent || activeIntent;

            return (
              <StyledItemWrapper
                key={item.value}
                ref={(el: HTMLDivElement | null) => {
                  wrapperRefs.current[item.value] = el;
                }}
                isSelected={isSelected}
                isBeforeSelected={isBeforeSelected}
                isLast={isLastVisible}
                theme={theme}
                surfaces={surfaces}
                fluid={stretch}
              >
                <ReqoreButton
                  {...item.props}
                  ref={(el) => {
                    itemRefs.current[item.value] = el;
                  }}
                  flat
                  transparent
                  // The item's own fields win over its props, but only where they are set.
                  {...omitBy(
                    {
                      icon: item.icon,
                      rightIcon: item.rightIcon,
                      ...badgeProps.get(item.value),
                      tooltip: item.tooltip,
                      effect: item.effect,
                    },
                    isUndefined
                  )}
                  disabled={itemDisabled}
                  size={size}
                  fluid={stretch}
                  intent={
                    isSelected && selectedItemIntent
                      ? selectedItemIntent
                      : undefined
                  }
                  customTheme={
                    isSelected && !selectedItemIntent
                      ? {
                          main: getReadableColorFrom(theme.main, undefined, undefined, undefined, theme.originalMain),
                        }
                      : customTheme
                  }
                  onClick={() => handleSelect(item.value)}
                  role='radio'
                  aria-checked={isSelected}
                  tabIndex={
                    isSelected
                      ? 0
                      : selectedVisibleIndex < 0 && index === 0
                      ? 0
                      : -1
                  }
                  className={`${item.props?.className || ''} reqore-segmented-control-item`}
                  pill={pill}
                  style={fitSize ? { ...item.props?.style, ...fittedItemStyle } : item.props?.style}
                >
                  {item.label}
                </ReqoreButton>
              </StyledItemWrapper>
            );
          })}
          {hasOverflow && (
            <StyledItemWrapper
              key={MORE_KEY}
              $pinToEnd={foldToFit && foldOpen}
              ref={(el: HTMLDivElement | null) => {
                wrapperRefs.current[MORE_KEY] = el;
              }}
              isSelected={isSelectedHidden}
              isBeforeSelected={false}
              isLast
              theme={theme}
              surfaces={surfaces}
              fluid={stretch}
            >
              <ReqorePopover
                component={ReqoreButton}
                componentProps={moreButtonProps}
                closeOnOutsideClick
                isReqoreComponent
                noWrapper
                handler='hoverStay'
                // the hidden segments' only way in: a tap opens it too
                opensOnTap
                onToggleChange={setFoldOpen}
                content={moreMenu}
              />
            </StyledItemWrapper>
          )}
        </StyledSegmentedControl>
      );

      return foldToFit ? (
        <StyledFoldSlot
          ref={slotRef}
          className='reqore-segmented-control-slot'
          style={{ minWidth: foldedFloor }}
        >
          {control}
        </StyledFoldSlot>
      ) : (
        control
      );
    }
  )
);

export default ReqoreSegmentedControl;
