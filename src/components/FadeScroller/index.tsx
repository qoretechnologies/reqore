import { forwardRef, memo, ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { css, keyframes } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled from '../../helpers/styled';
import { GAP_FROM_SIZE, TSizes } from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import { TReqoreHexColor } from '../Effect';
import { getMainBackgroundColor } from '../../helpers/colors';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { DRAG_TO_SCROLL_THRESHOLD, NON_DRAGGABLE } from '../../hooks/useDragToScroll';
import { usePointerDrag } from '../../hooks/usePointerDrag';
import { IReqoreScrollFadeMeasurement, useScrollFade } from '../../hooks/useScrollFade';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreFluid,
  IWithReqoreTooltip,
} from '../../types/global';
import { ReqoreTooltipComponent } from '../TooltipComponent';

/**
 * Width of the edge fade, in pixels. Wide enough to read as a gradient rather than
 * a hard edge, narrow enough not to obscure a whole item.
 */
const FADE_WIDTH = 36;

export interface IReqoreFadeScrollerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreFluid,
    IWithReqoreTooltip {
  /** The row's contents. Laid out horizontally and never wrapped. */
  children: ReactNode;
  /** Ref to the element that scrolls. Use it to read the visible width or set scrollLeft. */
  contentRef?: React.Ref<HTMLDivElement>;
  /**
   * Gap between children, on the standard size scale.
   * @default normal
   */
  gapSize?: TSizes;
  /**
   * Gap between children in px, in place of \`gapSize\`: for a row whose item widths are worked
   * out from its gap (as many whole cards as fit, then the next one's edge), at a gap the size
   * scale has no step for. A marquee's loop keeps it too.
   */
  gap?: number;
  /**
   * Fills its host's height, as a panel's \`fill\` does (\`height: 100%\` and \`flex: 1\`), and its
   * row takes that height: a sideways scroller that is the body of a column (a wide editor scrolled
   * sideways in a narrow panel, its header and its lists moving together). Its children keep
   * \`verticalAlign\`; \`'stretch'\` gives them the height too. Default \`false\`.
   */
  fill?: boolean;
  /**
   * Cross-axis alignment of the row.
   * @default center
   */
  verticalAlign?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  /**
   * Keep children at their natural width (`flex: 0 0 auto`) so they overflow into
   * the scroll area instead of being squashed. Right for text, tags and chips.
   * Pass `false` for a row of self-sizing grow-tiles (a stat rail) whose own
   * `flex` should win.
   * @default true
   */
  rigid?: boolean;
  /**
   * Edge fade colour. Defaults to the surface the row sits on — the resolved
   * `intent` colour when one is set, otherwise the main background — so the fade
   * reads as the content dissolving into its surface rather than as a grey smudge.
   * Set it explicitly when the row sits on something neither of those describes.
   */
  fadeColor?: TReqoreHexColor;
  /**
   * Show a fade on an edge that has content scrolled out of view.
   * @default true
   */
  fade?: boolean;
  /**
   * Let the row be scrolled by grabbing it and pulling sideways.
   *
   * A mouse has no horizontal axis, so a row that overflows is reachable only by
   * shift+wheel or a trackpad gesture — neither discoverable, and the first
   * unavailable on a plain wheel mouse. Dragging is the gesture a rail of peers
   * already looks like it should accept.
   *
   * Selecting text inside the row is preserved rather than traded away: hold
   * **Shift** and drag to select on a pointer device, and on touch the drag
   * never engages at all, so native panning and long-press-to-select both apply
   * unchanged.
   *
   * Opt-in, because it changes what a press-and-move does on an existing row.
   * @default false
   */
  dragToScroll?: boolean;
  /**
   * Scroll the row by itself, continuously and seamlessly — a strip of partner
   * logos, a ticker of recent events, a rail of names that should feel alive.
   *
   * The children are rendered twice, the second copy `aria-hidden`, and the track
   * slides exactly one copy's width before it starts over, so the loop has no
   * seam. The row pauses while the pointer rests on it or anything inside it has
   * focus (`marqueePauseOnHover`), so a logo can be looked at and a link inside
   * can be clicked. Under `prefers-reduced-motion` it does not move at all: the
   * copy is not rendered and the row is the plain scrollable row it would be
   * without this prop.
   *
   * Both edges fade while it runs — there is always content past each edge — and
   * `dragToScroll` is ignored, because a row that drives itself is not scrollable.
   * @default false
   */
  marquee?: boolean;
  /**
   * Marquee pace in pixels per second. One loop's duration follows from the
   * measured width of the content, so a long row and a short one move at the
   * same speed rather than taking the same time.
   * @default 40
   */
  marqueeSpeed?: number;
  /**
   * Pause the marquee while hovered or while something inside it has focus.
   * @default true
   */
  marqueePauseOnHover?: boolean;
}

/* How far a press moves before it is a drag, and what a drag never starts on (text entry, and
   anything marked `reqore-no-drag-scroll`, a consumer's own grab handle): the same for this row and
   a table, from `useDragToScroll`. */

interface IStyledFadeScrollerProps {
  $fadeColor: string;
  $fluid?: boolean;
  $fill?: boolean;
  theme: IReqoreTheme;
}

/*
 * The fades are overlay gradients on the wrapper rather than a mask on the scroller,
 * so they sit above the content without entering the scroll flow — a `::before` inside
 * the scrolling element would scroll away with everything else. `pointer-events: none`
 * keeps them from swallowing clicks on the items underneath.
 */
const StyledFadeScrollerWrapper = styled.div<IStyledFadeScrollerProps>`
  position: relative;
  /* Fluid fills its container (a rail spanning a panel). Non-fluid sizes to its
     content, so the row can sit BESIDE something in a flex layout — a forced 100%
     makes a wrapping flex parent break it onto its own line. */
  width: ${({ $fluid }) => ($fluid ? '100%' : 'auto')};
  max-width: 100%;
  min-width: 0;

  ${({ $fill }) =>
    $fill &&
    css`
      /* The host's height, or the rest of a column it shares, and its row takes it (\`fill\`). */
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      height: 100%;
      flex: 1;
      min-height: 0;
    `}

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: ${FADE_WIDTH}px;
    pointer-events: none;
    z-index: 2;
    transition: opacity 0.15s ease-out;
  }

  &::before {
    left: 0;
    background: linear-gradient(to right, ${({ $fadeColor }) => $fadeColor}, transparent);
    opacity: 0;
  }

  &::after {
    right: 0;
    background: linear-gradient(to left, ${({ $fadeColor }) => $fadeColor}, transparent);
    opacity: 0;
  }

  /* Which edges fade is a MEASUREMENT, so it is carried by classes rather than
     by props — the same reasoning that already puts the grab cursor on a class.
     Routing it through state meant a layout effect that ran after every render
     and called setState, guarded only by comparing the two booleans: correct
     while the measurement is stable, and an unbreakable render loop the moment
     it is not. Toggling a class cannot re-enter the render at all. */
  &.reqore-fade-scroller-fade-left::before {
    opacity: 1;
  }

  &.reqore-fade-scroller-fade-right::after {
    opacity: 1;
  }

  /* A marquee always has content past both edges, so both fades are on for as
     long as it runs — no measurement needed, and none is made. */
  &.reqore-fade-scroller-marquee-fade::before,
  &.reqore-fade-scroller-marquee-fade::after {
    opacity: 1;
  }
`;

interface IStyledScrollProps {
  $gap: number;
  $verticalAlign: string;
  $rigid: boolean;
  $fluid?: boolean;
  $marquee?: boolean;
  $fill?: boolean;
}

/*
 * The scrollbar is hidden on purpose: the fade IS the affordance, and a native
 * horizontal bar under a single row of chips is thicker than the row it describes.
 * The row stays scrollable by wheel, trackpad, touch and keyboard regardless.
 */
const StyledFadeScrollerContent = styled.div<IStyledScrollProps>`
  display: flex;
  flex-wrap: nowrap;
  align-items: ${({ $verticalAlign }) => $verticalAlign};
  gap: ${({ $gap }) => $gap}px;
  width: ${({ $fluid }) => ($fluid ? '100%' : 'auto')};
  max-width: 100%;
  min-width: 0;
  /* A marquee drives itself: nothing to scroll, and a scrollbar would be a lie. */
  overflow-x: ${({ $marquee }) => ($marquee ? 'hidden' : 'auto')};
  overflow-y: hidden;
  /* Keeps a focus ring on the last item from being clipped by the overflow box. */
  padding-bottom: 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }

  ${({ $fill }) =>
    $fill &&
    css`
      flex: 1 1 auto;
      min-height: 0;
    `}

  ${({ $rigid }) =>
    $rigid &&
    `
    & > * {
      flex: 0 0 auto;
    }
  `}

  /* Drag state is carried by CLASSES, not by props, because it is not React
     state: a drag is a transient pointer interaction, and routing it through
     setState would re-render every child on every drag — on the rail this was
     built for, that is a whole row of memoized tiles, mid-gesture.

     The grab cursor appears only when there is somewhere to go: an idle "grab"
     on a row that already fits is a promise the row cannot keep. The class is
     toggled by the same measurement that draws the fades, so the cursor and the
     fade can never disagree about whether the row overflows. */
  &.reqore-fade-scroller-draggable {
    cursor: grab;
  }

  /* While dragging, the whole row is the control: suppress selection so pulling
     across a tile drags it instead of highlighting its label, and keep the
     grabbing cursor even as the pointer passes over children that set their own
     (a clickable tile sets the pointer cursor). */
  &.reqore-fade-scroller-dragging {
    cursor: grabbing;
    user-select: none;
    -webkit-user-select: none;

    & * {
      cursor: grabbing !important;
      user-select: none !important;
      -webkit-user-select: none !important;
    }
  }
`;

const marqueeSlide = keyframes`
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
`;

/*
 * The track holds two copies of the row and slides by half its own width — one
 * copy — per loop. The duration is a custom property set from the measured copy
 * width, so the pace in pixels per second is the same however long the row is.
 */
const StyledMarqueeTrack = styled.div<{ $pauseOnHover: boolean }>`
  display: flex;
  flex-wrap: nowrap;
  width: max-content;
  animation: ${marqueeSlide} var(--reqore-marquee-duration, 30s) linear infinite;
  will-change: transform;

  ${({ $pauseOnHover }) =>
    $pauseOnHover &&
    css`
      /* \`&&\`, not \`&\`: styled-components turns a lone \`&\` after the start of a selector into
         the class every track shares, so one marquee that pauses on hover paused them all,
         \`pauseOnHover={false}\` too. \`&&\` is this track's own class. */
      .reqore-fade-scroller-marquee:focus-within && {
        animation-play-state: paused;
      }

      @media ${reqoreMedia.hover} {
        .reqore-fade-scroller-marquee:hover && {
          animation-play-state: paused;
        }
      }
    `}

  /* Belt and braces: the component already renders a plain row under reduced
     motion, this covers a preference that changes after mount. */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/*
 * One copy of the row. The space between its last item and the next copy's first
 * has to equal the gap inside it, or the loop shows a seam — so each copy carries
 * that gap as padding, which also keeps "half the track" exactly one copy wide.
 */
const StyledMarqueeGroup = styled.div<Omit<IStyledScrollProps, '$fluid' | '$marquee' | '$fill'>>`
  display: flex;
  flex-wrap: nowrap;
  align-items: ${({ $verticalAlign }) => $verticalAlign};
  gap: ${({ $gap }) => $gap}px;
  padding-right: ${({ $gap }) => $gap}px;

  ${({ $rigid }) =>
    $rigid &&
    `
    & > * {
      flex: 0 0 auto;
    }
  `}
`;

/**
 * A single-line horizontal scroller that fades whichever edge has content out of
 * view — for chip strips, tag rows, stat rails, breadcrumb trails and any other row
 * of peers that would otherwise wrap into a ragged block on a narrow screen.
 *
 * Wrapping is the wrong answer for a row of equal-weight items: on a phone five
 * tiles become five lines and push the page's actual content below the fold. One
 * swipeable band keeps the row one row. The fade is what makes the overflow
 * discoverable — without it a clipped row looks like a complete one.
 *
 * @example
 * <ReqoreFadeScroller gapSize='small'>
 *   {tags.map((tag) => <ReqoreTag key={tag} label={tag} />)}
 * </ReqoreFadeScroller>
 */
export const ReqoreFadeScroller = memo(
  forwardRef<HTMLDivElement, IReqoreFadeScrollerProps>(
    (
      {
        children,
        contentRef,
        gapSize = 'normal',
        gap,
        fill = false,
        verticalAlign = 'center',
        rigid = true,
        fadeColor,
        fade = true,
        dragToScroll = false,
        marquee = false,
        marqueeSpeed = 40,
        marqueePauseOnHover = true,
        fluid = true,
        intent,
        customTheme,
        inheritCustomTheme,
        tooltip,
        className,
        ...rest
      }: IReqoreFadeScrollerProps,
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
      const { targetRef: scrollRef, setRef: setScrollRef } =
        useCombinedRefs<HTMLDivElement>(contentRef);
      const trackRef = useRef<HTMLDivElement>(null);
      const groupRef = useRef<HTMLDivElement>(null);
      const { targetRef, setRef } = useCombinedRefs<HTMLDivElement>(ref);
      // Someone who asked their OS for less motion gets the plain row: no copy,
      // no animation, and the fades measured like any other row.
      const reducedMotion = useMemo(
        () =>
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        []
      );
      const marqueeActive = marquee && !reducedMotion;
      // A row that drives itself cannot also be dragged.
      const canDrag = dragToScroll && !marqueeActive;
      // Read inside the measurement pass, which is dependency-free so it can be
      // handed to listeners and observers once and never rebuilt.
      const dragToScrollRef = useRef(canDrag);
      dragToScrollRef.current = canDrag;

      // The cursor follows the measurement, not the render: toggling a class
      // here keeps "can this be dragged?" answered by the same pass that
      // decides which edges fade, without a state round-trip.
      const onMeasure = useCallback(
        ({ element, overflows }: IReqoreScrollFadeMeasurement) => {
          element.classList.toggle(
            'reqore-fade-scroller-draggable',
            dragToScrollRef.current && overflows
          );
        },
        []
      );

      // Which edges fade is a measurement carried by classes on the wrapper (see
      // the styled block above, and the hook for why it is never state). The
      // pass re-runs on scroll, on resize and after every render.
      useScrollFade({
        scrollRef,
        targetRef,
        axis: 'x',
        // The marquee's fades are static (see the wrapper styles); measuring
        // scrollLeft against a translating track would only ever find the start.
        enabled: fade && !marqueeActive,
        startClassName: 'reqore-fade-scroller-fade-left',
        endClassName: 'reqore-fade-scroller-fade-right',
        onMeasure,
      });

      /* One loop takes as long as one copy needs to pass at `marqueeSpeed`. The
         copy is measured rather than assumed, and re-measured when it changes
         size — logos load after the first paint and a row of them gets wider. */
      useEffect(() => {
        const track = trackRef.current;
        const group = groupRef.current;

        if (!marqueeActive || !track || !group) {
          return undefined;
        }

        const apply = () => {
          const width = group.offsetWidth;

          if (width > 0) {
            track.style.setProperty(
              '--reqore-marquee-duration',
              `${width / Math.max(1, marqueeSpeed)}s`
            );
          }
        };

        apply();

        if (typeof ResizeObserver === 'undefined') {
          return undefined;
        }

        const observer = new ResizeObserver(apply);

        observer.observe(group);

        return () => observer.disconnect();
      }, [marqueeActive, marqueeSpeed]);

      const dragStartScrollLeftRef = useRef(0);

      /* The drag is the library's shared pointer drag — the one a sheet is pushed away with
         and a tier stack swiped — with the row's own rules on top (see `dragToScroll`): never
         from touch, never with Shift held, never from text entry, and only when there is
         somewhere to go. The gesture is tracked on the window, so a pull that leaves the row
         at once still moves it and a release the page never saw still ends it.

         Drag state stays OUT of React state (`trackDragging: false`): a drag is a transient
         pointer interaction, and routing it through setState would re-render every child on
         every gesture — on the rail this was built for, that is a whole row of memoized tiles,
         mid-gesture. The classes are toggled here instead, as the fades are. */
      const { handlers: dragHandlers } = usePointerDrag({
        enabled: canDrag,
        axis: 'x',
        slop: DRAG_TO_SCROLL_THRESHOLD,
        trackDragging: false,
        canStart: (event) =>
          // Touch already pans natively and long-press already selects; taking the gesture
          // over would replace two working behaviours with one.
          event.pointerType !== 'touch' &&
          // Shift is the documented escape hatch to "select instead of drag".
          !event.shiftKey &&
          !(event.target as HTMLElement | null)?.closest?.(NON_DRAGGABLE) &&
          // Nothing to scroll: leave the press alone entirely so a click on a row that
          // happens to fit behaves exactly as it did before.
          event.currentTarget.scrollWidth > event.currentTarget.clientWidth,
        onStart: (element) => {
          dragStartScrollLeftRef.current = element.scrollLeft;
          element.classList.add('reqore-fade-scroller-dragging');
        },
        onMove: ({ dx }) => {
          const element = scrollRef.current;

          if (element) {
            element.scrollLeft = dragStartScrollLeftRef.current - dx;
          }
        },
        onEnd: () => {
          scrollRef.current?.classList.remove('reqore-fade-scroller-dragging');
        },
      });

      /* An intent tints the fade, because the fade IS this component's only
         surface — there is no border or background for an intent to colour
         instead. Without this, `intent` would type-check and paint nothing. */
      const resolvedFadeColor = useMemo(
        () => fadeColor ?? (intent ? theme.intents[intent] : getMainBackgroundColor(theme)),
        [fadeColor, intent, theme]
      );
      // A gap in px wins over the size scale's (\`gap\`); a negative one is none.
      const resolvedGap = gap !== undefined ? Math.max(0, gap) : GAP_FROM_SIZE[gapSize];

      return (
        <ReqoreTooltipComponent
          {...rest}
          Component={StyledFadeScrollerWrapper}
          tooltip={tooltip}
          ref={setRef}
          theme={theme}
          className={[
            className || '',
            'reqore-fade-scroller',
            marqueeActive ? 'reqore-fade-scroller-marquee' : '',
            marqueeActive && fade ? 'reqore-fade-scroller-marquee-fade' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          $fadeColor={resolvedFadeColor}
          $fluid={fluid}
          $fill={fill}
        >
          <StyledFadeScrollerContent
            {...dragHandlers}
            ref={setScrollRef}
            className='reqore-fade-scroller-content'
            $gap={resolvedGap}
            $verticalAlign={verticalAlign}
            $rigid={rigid}
            $fluid={fluid}
            $marquee={marqueeActive}
            $fill={fill}
          >
            {marqueeActive ? (
              <StyledMarqueeTrack
                ref={trackRef}
                className='reqore-fade-scroller-marquee-track'
                $pauseOnHover={marqueePauseOnHover}
              >
                <StyledMarqueeGroup
                  ref={groupRef}
                  className='reqore-fade-scroller-marquee-group'
                  $gap={resolvedGap}
                  $verticalAlign={verticalAlign}
                  $rigid={rigid}
                >
                  {children}
                </StyledMarqueeGroup>
                <StyledMarqueeGroup
                  aria-hidden='true'
                  className='reqore-fade-scroller-marquee-group reqore-fade-scroller-marquee-clone'
                  $gap={resolvedGap}
                  $verticalAlign={verticalAlign}
                  $rigid={rigid}
                >
                  {children}
                </StyledMarqueeGroup>
              </StyledMarqueeTrack>
            ) : (
              children
            )}
          </StyledFadeScrollerContent>
        </ReqoreTooltipComponent>
      );
    }
  )
);

ReqoreFadeScroller.displayName = 'ReqoreFadeScroller';

export default ReqoreFadeScroller;
