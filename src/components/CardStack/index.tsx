import { mix } from 'polished';
import React, {
  forwardRef,
  isValidElement,
  memo,
  ReactElement,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import { useContext } from 'use-context-selector';
import { GAP_FROM_SIZE, RADIUS_FROM_RADIUS_SIZE, TSizes } from '../../constants/sizes';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import CustomThemeContext from '../../context/CustomThemeContext';
import {
  getMainBackgroundColor,
  getOpaqueColor,
  getReadableAccentColor,
  getReadableColor,
  shouldDarken,
} from '../../helpers/colors';
import { getSwipeStep, SWIPE } from '../../helpers/gestures';
import { isTextEntry } from '../../helpers/utils';
import { NARROW_CONTAINER_BREAKPOINT_PX, useNarrowContainer } from '../../hooks/useNarrowContainer';
import { usePointerDrag } from '../../hooks/usePointerDrag';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreSize,
  IWithReqoreTooltip,
} from '../../types/global';
import ReqoreButton from '../Button';
import { TReqoreHexColor } from '../Effect';
import { ReqoreTooltipComponent } from '../TooltipComponent';

/** How a card stack lays its cards out on a narrow container (see `mobileBreakpoint`). */
export type TReqoreCardStackMobileLayout = 'columns' | 'stack';

export interface IReqoreCardStackProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'>,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /** The cards: any elements, drawn as they are. Anything that is not an element is ignored. */
  children?: React.ReactNode;
  /**
   * The cards' names, in order: each card's accessible name in the stack and its dot's. A card
   * without one is named by its place alone (`'2 of 3'`).
   */
  itemNames?: (string | undefined)[];
  /** Narrowest a card's column may get in the row. Default `'240px'`. */
  minColumnWidth?: string;
  /** Widest a card's column may get in the row. Default `'1fr'` (the row fills the stack). */
  maxColumnWidth?: string;
  /** Space between the cards in the row, and between the stack and its controls. Default `'big'`. */
  gapSize?: TSizes;
  /**
   * The layout on a narrow container. `'stack'` (the default): one card in front and its
   * neighbours behind it on either side — scaled down, dimmed and turned a little away — swiped
   * (touch or a mouse drag), stepped with the arrow keys, or chosen with the buttons and the dots
   * under it. `'columns'`: the row wraps, down to one card per line.
   */
  mobileLayout?: TReqoreCardStackMobileLayout;
  /**
   * The stack's own width, in px, at or below which `mobileLayout` applies. Measured on the
   * stack, not the viewport, so a stack in a narrow column of a wide page stacks too. Default
   * 480, Reqore's mobile breakpoint.
   */
  mobileBreakpoint?: number;
  /** The card in front of the stack (controlled). */
  activeIndex?: number;
  /** The card in front at first (uncontrolled). Default 0. */
  defaultActiveIndex?: number;
  /** Called with the index of the card the user brought to the front. */
  onActiveIndexChange?: (index: number) => void;
  /**
   * Whether the stack wraps round at its ends. Default `false`: the first and the last card are
   * ends, and a swipe past an end gives a little and springs back.
   */
  loop?: boolean;
  /** Accessible name of the stack (a carousel). Default `'Cards'`. */
  stackLabel?: string;
  /** Accessible name of the button that brings the previous card to the front. */
  previousLabel?: string;
  /** Accessible name of the button that brings the next card to the front. */
  nextLabel?: string;
  /**
   * Accessible name of one card in the stack, also announced when it comes to the front.
   * Default: `'Pro, 2 of 3'` (the card's name from `itemNames`, then its place).
   */
  stackItemLabel?: (name: string | undefined, index: number, count: number) => string;
  /**
   * The prefix of the class names on the stack and its parts (`<prefix>-item`, `<prefix>-dot`, …).
   * Default `'reqore-card-stack'`. For a component that draws itself as a card stack and keeps
   * its own class hooks.
   */
  partClassName?: string;
}

/** The narrowest a card's column gets in the row, unless `minColumnWidth` says otherwise. */
export const CARD_STACK_MIN_COLUMN_WIDTH = '240px';

/** How far a neighbour shows past the front card, on either side, in px. */
export const CARD_STACK_PEEK_FROM_SIZE: Record<TSizes, number> = {
  micro: 8,
  tiny: 10,
  small: 14,
  normal: 20,
  big: 24,
  huge: 28,
  massive: 32,
};

/** A dot's hit area, in px (the mark inside it is `CARD_STACK_DOT_MARK_FROM_SIZE`). */
export const CARD_STACK_DOT_FROM_SIZE: Record<TSizes, number> = {
  micro: 16,
  tiny: 20,
  small: 24,
  normal: 28,
  big: 32,
  huge: 36,
  massive: 40,
};

/** The dot itself, in px; the front card's is a pill two and a half times as wide. */
export const CARD_STACK_DOT_MARK_FROM_SIZE: Record<TSizes, number> = {
  micro: 4,
  tiny: 5,
  small: 6,
  normal: 8,
  big: 10,
  huge: 12,
  massive: 14,
};

/** How the stack looks and moves. */
export const CARD_STACK = {
  /** A neighbour's scale and turn (degrees: its outer edge comes forward, facing the front). */
  neighbourScale: 0.9,
  neighbourRotate: 12,
  /**
   * How bright a neighbour is drawn, on a dark and on a light theme. Dimmed by brightness, not
   * by opacity: a card faded towards a page of nearly its own colour disappears, while a darker
   * (or, on a light page, greyer) one reads as standing in the front card's shadow.
   */
  neighbourBrightness: { dark: 0.65, light: 0.9 },
  /** A card two or more steps from the front: smaller still, and faded out. */
  hiddenScale: 0.8,
  /** Of the stack, for the turn: the distance to the viewer, in px. */
  perspective: 900,
  /** The switch: a curve that overshoots a little and settles, like a spring. */
  duration: 480,
  easing: 'cubic-bezier(0.22, 1.25, 0.36, 1)',
  /**
   * A swipe brings the next card to the front past this share of the card's width, or faster
   * than `swipeVelocity` (px per ms); a press is a click until it has moved `slop` px; a drag past
   * an end moves the stack by `resistance` of itself. The library's shared thresholds (`SWIPE`).
   */
  swipeDistance: SWIPE.distance,
  swipeVelocity: SWIPE.velocity,
  slop: SWIPE.slop,
  resistance: SWIPE.resistance,
} as const;

/** `index` wrapped round (`loop`) or held to the ends of `count` cards. */
export const normalizeCardStackIndex = (index: number, count: number, loop?: boolean): number => {
  if (count <= 0) {
    return 0;
  }

  if (loop) {
    return ((index % count) + count) % count;
  }

  return Math.min(Math.max(index, 0), count - 1);
};

/**
 * Steps from the front card to card `index`: negative on the left, positive on the right. With
 * `loop`, the shorter way round (a tie goes to the right).
 */
export const getCardStackOffset = (
  index: number,
  front: number,
  count: number,
  loop?: boolean
): number => {
  const offset = index - front;

  if (!loop || count <= 1) {
    return offset;
  }

  const forward = ((offset % count) + count) % count;

  return forward > count / 2 ? forward - count : forward;
};

/**
 * What a released swipe does: `1` brings the next card to the front (the stack was dragged to
 * the left), `-1` the previous one, `0` puts the front card back. A swipe counts when it went
 * far enough (`CARD_STACK.swipeDistance` of the card's `width`) or was quick enough
 * (`CARD_STACK.swipeVelocity`, in the direction it went).
 */
export const getCardStackSwipeStep = (
  distance: number,
  velocity: number,
  width: number
): -1 | 0 | 1 => {
  const step = getSwipeStep(distance, velocity, width, {
    distance: CARD_STACK.swipeDistance,
    velocity: CARD_STACK.swipeVelocity,
    slop: CARD_STACK.slop,
  });

  // The stack moves against the finger: dragged to the left, the NEXT card comes to the front.
  return step === 0 ? 0 : step < 0 ? 1 : -1;
};

const round = (value: number) => Math.round(value * 1000) / 1000;

export interface IReqoreCardStackItemStyle {
  transform: string;
  filter?: string;
  opacity: number;
  zIndex: number;
}

export interface IReqoreCardStackItemStyleOptions {
  /** How far a neighbour shows past the front card, in px. */
  peek: number;
  /** The neighbours' brightness (`CARD_STACK.neighbourBrightness`). Default 1: not dimmed. */
  brightness?: number;
  /** No turn: the stack lies flat. */
  reducedMotion?: boolean;
}

/**
 * Where a card sits in the stack, `position` steps from the front (fractional while a swipe is
 * under way): the front card at full size; a neighbour scaled to `CARD_STACK.neighbourScale`,
 * dimmed to `brightness`, turned a little and moved out so that `peek` px of it show past the
 * front card's edge; and a card further away smaller again and faded out. With `reducedMotion`
 * the neighbours are not turned.
 */
export const getCardStackItemStyle = (
  position: number,
  { peek, brightness = 1, reducedMotion }: IReqoreCardStackItemStyleOptions
): IReqoreCardStackItemStyle => {
  const { neighbourScale, neighbourRotate, hiddenScale } = CARD_STACK;
  const distance = Math.abs(position);
  const side = Math.sign(position);
  // From the front to a neighbour, then from a neighbour to a hidden card.
  const near = Math.min(distance, 1);
  const far = Math.min(Math.max(distance - 1, 0), 1);
  const scale = 1 - near * (1 - neighbourScale) - far * (neighbourScale - hiddenScale);
  // A scaled card is moved out by half the width it lost, plus the peek, so its outer edge
  // ends `peek` px past the front card's (the percentage is of its own, unscaled width).
  const percent = near * (1 - neighbourScale) * 50 + far * (neighbourScale - hiddenScale) * 50;
  const pixels = (near + far) * peek;
  const rotate = reducedMotion ? 0 : -side * near * neighbourRotate;
  const dim = 1 - near * (1 - brightness);
  const translate = `translateX(calc(${round(side * percent)}% + ${round(side * pixels)}px))`;

  return {
    transform: `${translate} scale(${round(scale)})${rotate ? ` rotateY(${round(rotate)}deg)` : ''}`,
    filter: dim < 1 ? `brightness(${round(dim)})` : undefined,
    opacity: round(1 - far),
    zIndex: Math.max(1, 100 - Math.round(distance * 10)),
  };
};

export const defaultCardStackItemLabel = (name: string | undefined, index: number, count: number) =>
  `${name ? `${name}, ` : ''}${index + 1} of ${count}`;

interface IStyledCardStackProps {
  $stack: boolean;
  $focusColor: string;
  $gap: number;
  $minColumnWidth: string;
  $maxColumnWidth: string;
}

/** Layout only: the row (a grid of equal-height columns), or the stack above its controls. */
const StyledCardStack = styled.div<IStyledCardStackProps>`
  position: relative;
  min-width: 0;

  ${({ $stack, $focusColor, $gap, $minColumnWidth, $maxColumnWidth }) =>
    $stack
      ? css`
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: ${$gap}px;
          border-radius: ${RADIUS_FROM_RADIUS_SIZE.normal}px;
          outline: none;

          /* The stack takes the focus (it is the carousel the arrow keys move). */
          &:focus-visible {
            outline: 2px solid ${$focusColor};
            outline-offset: 4px;
          }
        `
      : css`
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, ${$minColumnWidth}), ${$maxColumnWidth})
          );
          align-items: stretch;
          justify-content: center;
          gap: ${$gap}px;
        `}
`;

/**
 * The stack's frame: it takes the swipes and clips the neighbours at its sides, so a turned or
 * moving card never widens the page. In the row it is not a box at all.
 */
const StyledCardStackViewport = styled.div<{
  $stack: boolean;
  $dragging: boolean;
}>`
  ${({ $stack, $dragging }) =>
    $stack
      ? css`
          position: relative;
          /* Hidden where clip is not supported (which also clips the front card's shadow). */
          overflow-x: hidden;
          overflow-x: clip;
          /* The swipe is the stack's; a vertical move stays the page's, and a pinch zooms. Set on
             every element inside too: the browser resolves touch-action only up to the nearest
             scroll container, and a card's panel can be one (its content scrolls), so on the frame alone
             it never reached a finger on a card: the browser took the horizontal pan and cancelled
             the pointer, and on a phone no swipe moved the stack. */
          touch-action: pan-y pinch-zoom;

          & * {
            touch-action: pan-y pinch-zoom;
          }

          ${
            $dragging &&
            css`
              cursor: grabbing;
              user-select: none;
            `
          }
        `
      : css`
          display: contents;
        `}
`;

/** Every card of the stack in one grid cell: the stack is as tall as its tallest card. */
const StyledCardStackTrack = styled.div<{ $stack: boolean }>`
  ${({ $stack }) =>
    $stack
      ? css`
          display: grid;
          perspective: ${CARD_STACK.perspective}px;
        `
      : css`
          display: contents;
        `}
`;

/** The switch: a card glides on the spring curve; its dimming and fading settle sooner. */
const CARD_STACK_TRANSITION = [
  `transform ${CARD_STACK.duration}ms ${CARD_STACK.easing}`,
  `filter ${Math.round(CARD_STACK.duration * 0.6)}ms ease-out`,
  `opacity ${Math.round(CARD_STACK.duration * 0.6)}ms ease-out`,
].join(', ');

/** One card's cell. A grid of one, so the card fills it: every card is as tall as its row. */
const StyledCardStackItem = styled.div<{ $stack: boolean; $peek: number; $animate: boolean }>`
  display: grid;
  min-width: 0;

  ${({ $stack, $peek, $animate }) =>
    $stack &&
    css`
      position: relative;
      grid-area: 1 / 1;
      justify-self: center;
      width: calc(100% - ${$peek * 2}px);
      transform-origin: 50% 50%;
      will-change: transform, filter, opacity;
      transition: ${$animate ? CARD_STACK_TRANSITION : 'none'};
    `}
`;

/** Layout only: the previous button, the dots and the next button, centred under the stack. */
const StyledCardStackControls = styled.div<{ $gap: number }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ $gap }) => $gap}px;

  > div:nth-child(2) {
    display: flex;
    align-items: center;
  }
`;

/**
 * A dot: which card is in front, and a way to bring any of them there. A plain button rather
 * than a `ReqoreButton` — a pager's dot is a small mark with a finger-sized hit area round it,
 * and a Reqore button has no shape for that.
 */
const StyledCardStackDot = styled.button<{
  $hit: number;
  $mark: number;
  $active: boolean;
  $animate: boolean;
  $color: string;
  $idleColor: string;
}>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $hit }) => $hit}px;
  height: ${({ $hit }) => $hit}px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: ${({ $hit }) => $hit}px;
  background: none;
  cursor: pointer;

  &::before {
    content: '';
    display: block;
    width: ${({ $mark, $active }) => ($active ? Math.round($mark * 2.5) : $mark)}px;
    height: ${({ $mark }) => $mark}px;
    border-radius: ${({ $mark }) => $mark}px;
    background-color: ${({ $active, $color, $idleColor }) => ($active ? $color : $idleColor)};
    transition: ${({ $animate }) =>
      $animate ? 'width 0.2s ease-out, background-color 0.2s ease-out' : 'none'};
  }

  &:focus-visible {
    outline: 2px solid ${({ $color }) => $color};
    outline-offset: -2px;
  }
`;

/** The front card's name for a screen reader, said when it changes. Visually hidden. */
const StyledCardStackStatus = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

export const ReqoreCardStack = memo(
  forwardRef<HTMLDivElement, IReqoreCardStackProps>(
    (
      {
        children,
        itemNames,
        size,
        intent,
        customTheme,
        inheritCustomTheme,
        tooltip,
        className,
        minColumnWidth = CARD_STACK_MIN_COLUMN_WIDTH,
        maxColumnWidth = '1fr',
        gapSize = 'big',
        mobileLayout = 'stack',
        mobileBreakpoint = NARROW_CONTAINER_BREAKPOINT_PX,
        activeIndex,
        defaultActiveIndex,
        onActiveIndexChange,
        loop = false,
        stackLabel = 'Cards',
        previousLabel = 'Previous card',
        nextLabel = 'Next card',
        stackItemLabel = defaultCardStackItemLabel,
        partClassName = 'reqore-card-stack',
        onKeyDown,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const parentCustomTheme = useContext(CustomThemeContext);
      // The stack's theme reaches its cards and its controls; an inherited one is passed on.
      const cascadedCustomTheme =
        customTheme ?? (inheritCustomTheme === false ? undefined : parentCustomTheme);

      const cards = useMemo(
        () =>
          React.Children.toArray(children).filter((child) =>
            isValidElement(child)
          ) as ReactElement[],
        [children]
      );
      const count = cards.length;
      const names = useMemo(() => cards.map((_, index) => itemNames?.[index]), [cards, itemNames]);

      const [containerRef, isNarrow] = useNarrowContainer<HTMLDivElement>(mobileBreakpoint);
      const isStack = mobileLayout === 'stack' && isNarrow && count > 0;
      const reducedMotion = usePrefersReducedMotion();

      // The card the user brought to the front. Until they do, the front follows
      // `defaultActiveIndex`, so a front that is only known after the stack mounted (the cards
      // load) still starts there.
      const [chosenIndex, setChosenIndex] = useState<number | undefined>(undefined);
      const front = normalizeCardStackIndex(
        activeIndex ??
          chosenIndex ??
          (typeof defaultActiveIndex === 'number' && !Number.isNaN(defaultActiveIndex)
            ? Math.round(defaultActiveIndex)
            : 0),
        count
      );

      const rootRef = useRef<HTMLDivElement | null>(null);
      const viewportRef = useRef<HTMLDivElement | null>(null);
      const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
      const [dragOffset, setDragOffset] = useState(0);

      const setRootRef = useCallback(
        (node: HTMLDivElement | null) => {
          rootRef.current = node;
          containerRef.current = node;

          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        },
        [ref, containerRef]
      );

      const resolvedSize = size ?? 'normal';
      const peek = CARD_STACK_PEEK_FROM_SIZE[resolvedSize];
      const gap = GAP_FROM_SIZE[gapSize];

      const colors = useMemo(() => {
        const page = getOpaqueColor(getMainBackgroundColor(theme));
        const text = getOpaqueColor(getReadableColor(theme, undefined, undefined, true));
        const intentColor = intent ? theme.intents[intent] : undefined;
        const active = intentColor ? getReadableAccentColor(intentColor, page, 3) : text;

        return {
          active,
          idle: getReadableAccentColor(mix(0.4, text, page) as TReqoreHexColor, page, 3),
          neighbourBrightness: shouldDarken(page)
            ? CARD_STACK.neighbourBrightness.light
            : CARD_STACK.neighbourBrightness.dark,
        };
      }, [theme, intent]);

      const goTo = useCallback(
        (target: number) => {
          if (!count) {
            return;
          }

          const next = normalizeCardStackIndex(target, count, loop);

          if (next === front) {
            return;
          }

          if (activeIndex === undefined) {
            setChosenIndex(next);
          }

          onActiveIndexChange?.(next);
        },
        [count, loop, front, activeIndex, onActiveIndexChange]
      );

      // A card behind the front one is `inert`: out of the tab order, out of the accessibility
      // tree and out of the pointer's reach (a press on it reaches the stack, which brings it to
      // the front). Set on the element: React 18 has no prop for it.
      useLayoutEffect(() => {
        itemRefs.current.length = count;
        itemRefs.current.forEach((item, index) => {
          if (!item) {
            return;
          }

          if (isStack && index !== front) {
            item.setAttribute('inert', '');
          } else {
            item.removeAttribute('inert');
          }
        });
      }, [isStack, front, count]);

      // Focus inside the card that is leaving the front, or on a button that is about to be
      // disabled, would be lost: keep it on the stack.
      const keepFocusOnStack = useCallback(() => {
        const focused = document.activeElement;

        if (focused && focused !== rootRef.current && rootRef.current?.contains(focused)) {
          rootRef.current.focus({ preventScroll: true });
        }
      }, []);

      const getItemWidth = useCallback(() => {
        const viewport = viewportRef.current;

        return viewport ? Math.max(viewport.clientWidth - peek * 2, 0) : 0;
      }, [peek]);

      const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);

          if (
            !isStack ||
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
          ) {
            return;
          }

          const target = event.target as HTMLElement;

          // A key pressed in a portal (a popover a card opened) bubbles here through React.
          if (!event.currentTarget.contains(target) || isTextEntry(target)) {
            return;
          }

          let next: number;

          switch (event.key) {
            case 'ArrowLeft':
              next = front - 1;
              break;
            case 'ArrowRight':
              next = front + 1;
              break;
            case 'Home':
              next = 0;
              break;
            case 'End':
              next = count - 1;
              break;
            default:
              return;
          }

          event.preventDefault();

          if (itemRefs.current[front]?.contains(document.activeElement)) {
            keepFocusOnStack();
          }

          goTo(next);
        },
        [onKeyDown, isStack, front, count, goTo, keepFocusOnStack]
      );

      // The swipe: the shared pointer drag (the same one a sheet is pushed away with), along
      // the x axis so a mostly vertical press stays the page's to scroll. The stack follows the
      // finger, gives a little past an end, and on release steps to the next or previous card
      // when the swipe went far or fast enough (`getCardStackSwipeStep`).
      const { dragging: isDragging, handlers: dragHandlers } = usePointerDrag({
        enabled: isStack && count >= 2,
        axis: 'x',
        slop: CARD_STACK.slop,
        onMove: ({ dx }) => {
          // Past an end, the stack gives a little and springs back.
          const pastEnd = !loop && ((dx > 0 && front === 0) || (dx < 0 && front === count - 1));

          setDragOffset(pastEnd ? dx * CARD_STACK.resistance : dx);
        },
        onEnd: ({ dx, vx }, committed) => {
          setDragOffset(0);

          if (committed) {
            const step = getCardStackSwipeStep(dx, vx, getItemWidth());

            if (step) {
              goTo(front + step);
            }
          }
        },
      });

      // A press on a neighbour (inert, so it lands on the stack) brings it to the front.
      const handleViewportClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
          const frontItem = itemRefs.current[front];

          if (!isStack || !frontItem || frontItem.contains(event.target as Node)) {
            return;
          }

          const rect = frontItem.getBoundingClientRect();

          if (event.clientX < rect.left) {
            goTo(front - 1);
          } else if (event.clientX > rect.right) {
            goTo(front + 1);
          }
        },
        [isStack, front, goTo]
      );

      const handlePrevious = useCallback(() => {
        if (!loop && front - 1 <= 0) {
          keepFocusOnStack();
        }

        goTo(front - 1);
      }, [loop, front, goTo, keepFocusOnStack]);

      const handleNext = useCallback(() => {
        if (!loop && front + 1 >= count - 1) {
          keepFocusOnStack();
        }

        goTo(front + 1);
      }, [loop, front, count, goTo, keepFocusOnStack]);

      const itemWidth = isDragging ? getItemWidth() : 0;
      // The cards follow the finger, unless the user asked for less motion: then a swipe still
      // switches them, at once, when it ends.
      const dragProgress =
        isDragging && !reducedMotion && itemWidth > 0 ? dragOffset / itemWidth : 0;

      const items = cards.map((card, index) => {
        const offset = isStack ? getCardStackOffset(index, front, count, loop) : 0;
        const isFront = isStack && index === front;

        return (
          <StyledCardStackItem
            key={card.key ?? index}
            ref={(node: HTMLDivElement | null) => {
              itemRefs.current[index] = node;
            }}
            className={`${partClassName}-item${isFront ? ` ${partClassName}-item-front` : ''}`}
            $stack={isStack}
            $peek={peek}
            $animate={!isDragging && !reducedMotion}
            {...(isStack
              ? {
                  role: 'group',
                  'aria-roledescription': 'slide',
                  'aria-label': stackItemLabel(names[index], index, count),
                  'data-offset': offset,
                  style: getCardStackItemStyle(offset + dragProgress, {
                    peek,
                    brightness: colors.neighbourBrightness,
                    reducedMotion,
                  }),
                }
              : {})}
          >
            {card}
          </StyledCardStackItem>
        );
      });

      const root = (
        <ReqoreTooltipComponent
          {...rest}
          {...(isStack
            ? {
                role: 'region',
                'aria-roledescription': 'carousel',
                'aria-label': rest['aria-label'] ?? stackLabel,
                'data-active-index': front,
                tabIndex: rest.tabIndex ?? 0,
              }
            : {})}
          data-layout={isStack ? 'stack' : 'row'}
          Component={StyledCardStack}
          ref={setRootRef}
          tooltip={tooltip}
          className={`${className || ''} ${partClassName}`}
          onKeyDown={handleKeyDown}
          $stack={isStack}
          $focusColor={colors.active}
          $gap={gap}
          $minColumnWidth={minColumnWidth}
          $maxColumnWidth={maxColumnWidth}
        >
          <StyledCardStackViewport
            ref={viewportRef}
            className={`${partClassName}-viewport`}
            $stack={isStack}
            $dragging={isDragging}
            {...(isStack ? { ...dragHandlers, onClick: handleViewportClick } : {})}
          >
            <StyledCardStackTrack className={`${partClassName}-track`} $stack={isStack}>
              {items}
            </StyledCardStackTrack>
          </StyledCardStackViewport>
          {isStack && count > 1 ? (
            <StyledCardStackControls className={`${partClassName}-controls`} $gap={gap}>
              <ReqoreButton
                className={`${partClassName}-previous`}
                icon='ArrowLeftSLine'
                aria-label={previousLabel}
                size={resolvedSize}
                intent={intent}
                circle
                disabled={!loop && front === 0}
                onClick={handlePrevious}
              />
              <div className={`${partClassName}-dots`}>
                {names.map((name, index) => (
                  <StyledCardStackDot
                    key={cards[index].key ?? index}
                    type='button'
                    className={`${partClassName}-dot${
                      index === front ? ` ${partClassName}-dot-active` : ''
                    }`}
                    aria-label={name || stackItemLabel(name, index, count)}
                    aria-current={index === front ? 'true' : undefined}
                    $hit={CARD_STACK_DOT_FROM_SIZE[resolvedSize]}
                    $mark={CARD_STACK_DOT_MARK_FROM_SIZE[resolvedSize]}
                    $active={index === front}
                    $animate={!reducedMotion}
                    $color={colors.active}
                    $idleColor={colors.idle}
                    onClick={() => goTo(index)}
                  />
                ))}
              </div>
              <ReqoreButton
                className={`${partClassName}-next`}
                icon='ArrowRightSLine'
                aria-label={nextLabel}
                size={resolvedSize}
                intent={intent}
                circle
                disabled={!loop && front === count - 1}
                onClick={handleNext}
              />
            </StyledCardStackControls>
          ) : null}
          {isStack ? (
            <StyledCardStackStatus aria-live='polite' className={`${partClassName}-status`}>
              {stackItemLabel(names[front], front, count)}
            </StyledCardStackStatus>
          ) : null}
        </ReqoreTooltipComponent>
      );

      return (
        <ReqoreThemeProvider theme={theme} customTheme={cascadedCustomTheme}>
          {root}
        </ReqoreThemeProvider>
      );
    }
  )
);

export default ReqoreCardStack;
