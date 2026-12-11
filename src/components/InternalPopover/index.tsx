import { cloneDeep, isString } from 'lodash';
import { rgba } from 'polished';
import React, {
  MutableRefObject,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { usePopper } from 'react-popper';
import { useUnmount, useUpdateEffect } from 'react-use';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import { useReqoreProperty } from '../..';
import { RADIUS_FROM_SIZE } from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import { fadeIn } from '../../helpers/animations';
import {
  changeLightness,
  getColorFromMaybeString,
  getNotificationIntent,
  getReadableColor,
} from '../../helpers/colors';
import { getPrimaryGradient } from '../Effect';
import ReqoreMessage from '../Message';
import { IPopoverData } from '../Popover';
import { hideModifier } from './hideModifier';

const getPopoverArrowColor = ({ theme, dim, intent, flat, effect, isOpaque }) => {
  const primary = getPrimaryGradient(effect?.gradient);
  const primaryColorsRecord: Record<number | string, unknown> | undefined =
    primary && typeof primary.colors === 'object'
      ? (primary.colors as Record<number | string, unknown>)
      : undefined;
  const primaryFirstColor = primaryColorsRecord
    ? (Object.values(primaryColorsRecord)[0] as any)
    : undefined;
  return rgba(
    primary
      ? changeLightness(
          getColorFromMaybeString(theme, primary.borderColor || primaryFirstColor),
          0.04
        )
      : intent
      ? changeLightness(getNotificationIntent(theme, intent), flat ? 0.1 : 0.2)
      : theme.popover?.main ||
        rgba(
          changeLightness(
            flat ? theme.main : getNotificationIntent(theme, intent),
            flat ? 0.1 : 0.2
          ),
          isOpaque ? 1 : 0.3
        ),
    dim ? 0.3 : 1
  );
};

/** The hairline round a tooltip: its body's edge, and the two outer sides of its arrow. */
const popoverHairline = (theme: IReqoreTheme) => rgba(getReadableColor(theme), 0.1);

const StyledPopoverArrow = styled.div<{ theme: IReqoreTheme }>`
  width: 10px;
  height: 10px;
  position: absolute;
  z-index: -1;

  &:before {
    content: '';
    display: block;
    width: 0;
    height: 0;
    position: absolute;
    z-index: -1;
  }
`;

/** The side of a tooltip's arrow, square before it is turned 45deg. Turned, it reaches
 *  side / sqrt(2) / 2 = 8.5px past its centre, and its centre is 1px outside the body (below),
 *  so its point ends 9.5px out: short of the 10px gap to the target. A larger square ran its
 *  point into the target's own border, and the two edges crossing there made a bright dot. */
const HAIRLINE_ARROW_SIDE = 12;

/** The arrow box (`StyledPopoverArrow`) is 10px square and centred on the body's edge. */
const ARROW_BOX_CENTRE = 5;

/** How far outside the body's edge the turned square's centre sits: the width of the body's hairline. */
const ARROW_CENTRE_OUTSIDE_BODY = 1;

/**
 * The part of the turned square that is drawn, as a clip of the square before it is turned: the half
 * that points out of the body, and the band of the hairline between it and the body, which it covers.
 * The inner half lay under the body, and under a translucent body (a minimal tooltip's, an intent
 * washed at 30%) the two layers showed through each other as a second, brighter arrow inside the
 * tooltip. `corner` is the square's corner that becomes the point.
 */
const outerHalfClip = (corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'): string => {
  // the clip's inner edge runs along the body's edge; where it meets the square's sides, as shares of a side
  const cut = `${
    ((HAIRLINE_ARROW_SIDE - Math.SQRT2 * ARROW_CENTRE_OUTSIDE_BODY) / HAIRLINE_ARROW_SIDE) * 100
  }%`;
  const rest = `${((Math.SQRT2 * ARROW_CENTRE_OUTSIDE_BODY) / HAIRLINE_ARROW_SIDE) * 100}%`;

  switch (corner) {
    case 'bottom-right':
      return `polygon(${cut} 0, 100% 0, 100% 100%, 0 100%, 0 ${cut})`;
    case 'top-left':
      return `polygon(0 0, 100% 0, 100% ${rest}, ${rest} 100%, 0 100%)`;
    case 'top-right':
      return `polygon(0 0, 100% 0, 100% 100%, ${cut} 100%, 0 ${rest})`;
    default:
      return `polygon(0 0, ${rest} 0, 100% ${cut}, 100% 100%, 0 100%)`;
  }
};

/**
 * A tooltip's arrow, for a popover with a hairline: one square turned 45deg, in the body's
 * colour, with the hairline on its two OUTER sides only. It replaces a triangle with a
 * second, 2px larger triangle behind it as its rim. Those were two translucent layers, so
 * where they overlapped each other and the body's ring the hairline was drawn twice, and the
 * arrow's three points stood out brighter than its sides. One element
 * draws one even 1px edge. Its centre sits 1px outside the body's edge, in the direction the
 * arrow points (`outwards`), and only its outer half is drawn (`outerHalfClip`): the band of it
 * next to the body covers the body's ring across the arrow's base, and its bordered sides start
 * where the ring ends.
 */
const hairlineArrow = (
  placement: 'top' | 'bottom' | 'left' | 'right',
  [outwardsX, outwardsY]: [number, number],
  sides: ['top' | 'bottom', 'left' | 'right']
) => css`
  &[data-popper-placement^='${placement}'] > ${StyledPopoverArrow}:before {
    width: ${HAIRLINE_ARROW_SIDE}px;
    height: ${HAIRLINE_ARROW_SIDE}px;
    box-sizing: border-box;
    border: 0 solid var(--reqore-popover-rim);
    ${sides.map((side) => `border-${side}-width: 1px;`).join('\n    ')}
    /* the hairline sits over what is behind the arrow, as the body's ring does */
    background-clip: padding-box;
    background-color: var(--reqore-popover-surface, ${(props) => getPopoverArrowColor(props)});
    transform: rotate(45deg);
    clip-path: ${outerHalfClip(`${sides[0]}-${sides[1]}`)};
    top: ${ARROW_BOX_CENTRE + outwardsY - HAIRLINE_ARROW_SIDE / 2}px;
    left: ${ARROW_BOX_CENTRE + outwardsX - HAIRLINE_ARROW_SIDE / 2}px;
  }
`;

/** Gutter kept between a popover and each viewport edge, so a clamped surface
 *  never sits flush against the side of the screen. */
const VIEWPORT_EDGE_GUTTER = 20;

/**
 * The least room below a target that still counts as somewhere to put a list.
 *
 * `keepPlacement` holds a surface below its target and clamps its height to the
 * space that is there. That is a good trade while the space is worth having and
 * a bad one as it runs out — the clamp bottoms out at zero, which renders an
 * open list nobody can see. A hundred pixels is about three rows of a menu plus
 * its padding: enough to read one option and know there are more to scroll to.
 * Less than that and the surface is better off flipped, wherever it lands.
 */
const MIN_USABLE_SPACE_BELOW = 100;
const VIEWPORT_MAX_WIDTH = `calc(100vw - ${VIEWPORT_EDGE_GUTTER}px)`;

/** The nearest ancestor that can actually be scrolled, or null. */
const scrollableAncestor = (element: HTMLElement | null): HTMLElement | null => {
  let node = element?.parentElement ?? null;

  while (node) {
    const { overflowY } = window.getComputedStyle(node);

    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      return node;
    }

    node = node.parentElement;
  }

  return null;
};

export const StyledPopoverWrapper = styled.div<{ theme: IReqoreTheme }>`
  ${({ animate }) =>
    animate &&
    css`
      animation: 0.2s ${fadeIn} ease-out;

      /* not where motion is unwelcome: there it is on screen at once */
      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `}

  /* Never wider than the viewport, whatever the caller asks for.
     Popper can flip or shift a surface but it cannot shrink one, so a popover
     wider than the screen — a long dropdown, a menu of descriptive rows — hangs
     off both edges with its content unreachable. Clamp to the viewport less a
     small gutter so it always has breathing room at the sides; an explicit
     maxWidth still wins whenever it is the smaller of the two.
     (No backticks in here: this comment lives inside a template literal.) */
  max-width: ${({ maxWidth }) =>
    maxWidth ? `min(${maxWidth}, ${VIEWPORT_MAX_WIDTH})` : VIEWPORT_MAX_WIDTH};

  /* A surface the pointer cannot reach must not be in its way.
     A plain hover tooltip closes as soon as the pointer is off it, so nothing on
     it was ever clickable, hoverable or scrollable - but it does cover things
     that are, and while it is up it takes their hover and their clicks. So it
     lets the pointer through, and everything the pointer is meant to reach -
     a click or focus popover, one held open on hover - keeps it.
     (No backticks in here: this comment lives inside a template literal.) */
  pointer-events: ${({ interactive }) => (interactive === false ? 'none' : undefined)};
  min-width: ${({ minWidth }) => minWidth};
  max-height: ${({ maxHeight }) => maxHeight};
  z-index: 999999;
  border-radius: ${RADIUS_FROM_SIZE.normal}px;
  border: ${({ flat, noWrapper, ...rest }: any) =>
    !flat && noWrapper ? `1px solid ${getPopoverArrowColor({ ...rest, flat })}` : undefined};

  ${({ transparent, theme, $hairline }) =>
    !transparent &&
    css`
      /* A deep drop shadow: the soft 10px glow in a near-black tint was invisible on a dark
         page. A popover that draws no edge of its own (a tooltip's flat body) also gets a
         hairline in the text colour, and its arrow the same hairline as a rim. Anything that
         has an edge already - a bordered body (flat={false}), or content that brings its own
         surface (a dropdown's menu panel, a date picker) - keeps that edge alone: a hairline
         round it drew a second border outside the first. The arrow's own edge is
         hairlineArrow, after the placements. */
      ${$hairline ? `--reqore-popover-rim: ${popoverHairline(theme)};` : ''}
      box-shadow: ${$hairline ? `0 0 0 1px ${popoverHairline(theme)}, ` : ''}0 10px 28px
        rgba(0, 0, 0, 0.55);
    `}

  &[data-popper-placement^='top'] > ${StyledPopoverArrow} {
    bottom: -5px;

    &:before {
      border-left: 10px solid transparent;
      border-right: 10px solid transparent;
      border-top: 10px solid var(--reqore-popover-surface, ${(props) => getPopoverArrowColor(props)});

      top: 5px;
      left: -5px;
    }
  }

  &[data-popper-placement^='bottom'] > ${StyledPopoverArrow} {
    top: -5px;

    &:before {
      border-left: 10px solid transparent;
      border-right: 10px solid transparent;
      border-bottom: 10px solid var(--reqore-popover-surface, ${(props) => getPopoverArrowColor(props)});

      top: -5px;
      left: -5px;
    }
  }

  &[data-popper-placement^='left'] > ${StyledPopoverArrow} {
    right: -5px;

    &:before {
      border-top: 10px solid transparent;
      border-bottom: 10px solid transparent;
      border-left: 10px solid var(--reqore-popover-surface, ${(props) => getPopoverArrowColor(props)});

      top: -5px;
      left: 5px;
    }
  }

  &[data-popper-placement^='right'] > ${StyledPopoverArrow} {
    left: -5px;

    &:before {
      border-top: 10px solid transparent;
      border-bottom: 10px solid transparent;
      border-right: 10px solid var(--reqore-popover-surface, ${(props) => getPopoverArrowColor(props)});

      top: -5px;
      left: -5px;
    }
  }

  ${({ $hairline }) =>
    $hairline &&
    css`
      ${hairlineArrow('top', [0, ARROW_CENTRE_OUTSIDE_BODY], ['bottom', 'right'])}
      ${hairlineArrow('bottom', [0, -ARROW_CENTRE_OUTSIDE_BODY], ['top', 'left'])}
      ${hairlineArrow('left', [ARROW_CENTRE_OUTSIDE_BODY, 0], ['top', 'right'])}
      ${hairlineArrow('right', [-ARROW_CENTRE_OUTSIDE_BODY, 0], ['bottom', 'left'])}
    `}

  &[data-popper-reference-hidden='true'] {
    visibility: hidden;
    pointer-events: none;
  }
`;

export const StyledPopoverContent = styled.div<{ $capped?: boolean }>`
  width: 100%;
  height: 100%;
  z-index: 20;
  position: relative;
  overflow: hidden;

  /* A surface with a height cap (maxHeight, or the room held below its target) keeps what it holds inside the
     cap. The cap was on the surface alone, and the content - 100% of a height the surface never sets - kept
     its own: a 382px list in a surface capped at 297px ran off the bottom of the window, past the surface's
     edge. The arrow is drawn outside the surface, so the surface itself does not clip.
     What can scroll its own content - a panel (its body scrolls) or a menu - is held to the cap: it shrinks
     to it and keeps its whole frame, its bottom border too, and only its own content scrolls. Scrolling the
     whole surface instead left the panel as tall as before, its bottom border scrolled out of sight under the
     surface's edge, and its rows scrolling inside that again. Anything else keeps
     its height, and the surface scrolls it, as before.
     (No backticks in here: this comment lives inside a template literal.) */
  ${({ $capped }) =>
    $capped &&
    css`
      display: flex;
      flex-direction: column;
      max-height: inherit;
      overflow-y: auto;

      > * {
        flex-shrink: 0;
      }

      > .reqore-panel,
      > .reqore-menu {
        flex-shrink: 1;
        min-height: 0;
      }
    `}
`;

export interface IReqoreInternalPopoverProps extends IPopoverData {
  onPopperUpdate?: (popperRef: MutableRefObject<any>) => void;
  onPopperClose?: () => void;
  closePopover: () => void;
  handler?: 'hover' | 'click' | 'focus' | 'hoverStay';
  onPopoverMouseEnter?: () => void;
  keepPlacement?: boolean;
  onPopoverMouseLeave?: () => void;
}

const InternalPopover: React.FC<IReqoreInternalPopoverProps> = memo(
  ({
    targetElement,
    content,
    placement,
    noArrow,
    noWrapper,
    useTargetWidth,
    transparent,
    interactive,
    maxWidth,
    minWidth,
    maxHeight,
    keepPlacement,
    offsetX = 0,
    offsetY = 0,
    intent,
    title,
    icon,
    minimal,
    flat = true,
    effect,
    backgroundBlur,
    updater,
    id,
    onPopperUpdate,
    onPopperClose,
    closePopover,
    onPopoverMouseEnter,
    onPopoverMouseLeave,
  }) => {
    const animations = useReqoreProperty('animations');
    const customPortalId = useReqoreProperty('customPortalId');
    const uiScale = useReqoreProperty('uiScale');
    const [popperElement, setPopperElement] = useState(null);
    const [arrowElement, setArrowElement] = useState(null);
    const popperRef: MutableRefObject<any> = useRef(null);
    const mutationObserber: MutableRefObject<any> = useRef(null);
    const resizeObserver = useRef<ResizeObserver | null>(null);
    const baseOffsetY = noArrow ? 5 : 10;
    /* Declared before `usePopper` because the flip modifier below reads it.
       See MIN_USABLE_SPACE_BELOW and the room-making effect. */
    const [mustFlip, setMustFlip] = useState(false);
    const { styles, attributes, forceUpdate, state } = usePopper(targetElement, popperElement, {
      placement,
      modifiers: [
        {
          name: 'offset',
          options: {
            offset: [offsetX, baseOffsetY + offsetY],
          },
        },
        {
          name: 'arrow',
          options: {
            element: arrowElement,
            padding: 8,
          },
        },
        {
          name: 'preventOverflow',
          options: {
            // Half the clamp's gutter on each side, so a surface shifted away
            // from an edge lands where the max-width already implies it should.
            padding: VIEWPORT_EDGE_GUTTER / 2,
          },
        },
        {
          /* Flipping is what puts a field's menu over the form the field
             belongs to, so `keepPlacement` turns it off and the surface is
             given room by scrolling instead — see the effect below.

             `mustFlip` puts it back. Holding the placement is a strong
             preference, not a promise to honour it at any cost: where there is
             no usable room below even after scrolling, the choice is not
             "below or over the form" but "over the form or nowhere at all". */
          name: 'flip',
          enabled: !keepPlacement || mustFlip,
        },
        // Popper's own, except that an ancestor with no box cannot hide the
        // target — see hideModifier.ts.
        hideModifier,
      ],
    });

    /* Making room for a placement that is held.
       With `flip` off the surface stays below its target, so it is this that
       has to find it somewhere to go: scroll the nearest scrollable ancestor
       until the surface fits underneath. Only then, if the scroller had
       nothing left to give, is the height clamped to what is actually there —
       a short list that scrolls is still readable, whereas one running off the
       bottom of the window is not.

       The scroll is made once per opening, guarded by the ref: scrolling moves
       the target, which re-runs Popper, which would otherwise bring us straight
       back here. The clamp is not: it follows the room below as it changes
       while the surface is open (see `clamp`). */
    const madeRoomFor = useRef<HTMLElement | null>(null);
    const [roomBelow, setRoomBelow] = useState<string | undefined>(undefined);

    useEffect(() => {
      if (!keepPlacement || !targetElement || !popperElement) return undefined;
      if (!String(placement ?? 'bottom').startsWith('bottom')) return undefined;

      const gap = baseOffsetY + offsetY + VIEWPORT_EDGE_GUTTER;
      /* What can be seen: the visual viewport where there is one (a phone's on-screen keyboard or a pinch zoom
         takes its share), else the window. */
      const visibleTop = () => Math.max(window.visualViewport?.offsetTop ?? 0, 0);
      const visibleBottom = () => {
        const visual = window.visualViewport;

        return visual
          ? Math.min(window.innerHeight, visual.offsetTop + visual.height)
          : window.innerHeight;
      };
      const spaceBelow = () => visibleBottom() - targetElement.getBoundingClientRect().bottom - gap;
      const spaceAbove = () => targetElement.getBoundingClientRect().top - visibleTop() - gap;

      /* Room is made by scrolling the nearest scrollable ancestor until the surface fits under its target -
         when the surface opens, and again when the window changes size under it (a phone turned, the
         keyboard coming up, a window resized): the same choice, made for the window as it now is. A scroll
         of the reader's own is never answered with another one. */
      const makeRoom = () => {
        const deficit = popperElement.offsetHeight - spaceBelow();

        if (deficit > 0) {
          const scroller = scrollableAncestor(targetElement);

          if (scroller) {
            const left = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
            /* The field never leaves view: it is scrolled up at most to the top of what shows it (its
               scroller, or the window where the scroller starts above it). Scrolled by the whole deficit, a
               list taller than a short window took the field out of sight - from y=209 to y=-59 in a 380px
               canvas - Popper marked it hidden, and the list closed as it opened. What is still
               missing then is taken from the list's height below, or it flips. */
            const shownFrom = Math.max(scroller.getBoundingClientRect().top, visibleTop());
            const toTheTop = Math.max(targetElement.getBoundingClientRect().top - shownFrom, 0);
            const by = Math.min(deficit, Math.max(left, 0), toTheTop);

            if (by > 0) {
              scroller.scrollTop += by;
              forceUpdate?.();
            }
          }
        }
      };

      if (madeRoomFor.current !== popperElement) {
        madeRoomFor.current = popperElement;
        makeRoom();
      }

      /* The surface is never taller than the room on the side it is drawn: its height is capped at that
         room, which caps nothing while it fits. Made once, the cap stayed what it was at the opening: a
         window made shorter, a phone turned on its side, the keyboard coming up or the page scrolled while
         the list was open, and the list ran off the bottom of the screen, and a popover
         should never outgrow the viewport. So it follows the room as it changes, on the events that change
         it: the window's and the visual viewport's size, any scroll, the target's size - at most once a
         frame. */
      const clamp = () => {
        const below = spaceBelow();

        /* Below is only a place if something can be READ there.
           Clamping to whatever is left is right while "whatever is left" is a
           few rows; it stops being right as it approaches nothing, and at the
           bottom of that slope sits `max-height: 0px` — a list that is mounted,
           open, and invisible, with `flip` switched off so there is nowhere else
           for it to go. Measured on a field pinned to the foot of the viewport
           with no scrollable ancestor: computed max-height 0px, rendered height
           0, at y=885 of a 900px window. Nothing tells the author the list even
           opened.

           So there is a floor, and under it the preference yields: the surface
           goes above its target where there is more room there, capped at that
           room, so Popper's flip finds it fits there and nowhere else. Covering
           the form is the cost this prop exists to avoid, and it is still
           cheaper than showing nothing at all. */
        if (below < MIN_USABLE_SPACE_BELOW) {
          const above = spaceAbove();

          if (above > below) {
            setMustFlip(true);
            setRoomBelow(`${above}px`);

            return;
          }
        }

        setMustFlip(false);
        setRoomBelow(`${Math.max(below, 0)}px`);
      };

      clamp();

      // one frame's events are answered once, after them; a resize also makes room again
      let frame: number | null = null;
      let resized = false;
      const followTheRoom = () => {
        if (frame === null) {
          frame = window.requestAnimationFrame(() => {
            frame = null;

            if (resized) {
              resized = false;
              makeRoom();
            }

            clamp();
          });
        }
      };
      const followTheWindow = () => {
        resized = true;
        followTheRoom();
      };
      const visual = window.visualViewport;
      const targetResized =
        typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(followTheRoom);

      window.addEventListener('resize', followTheWindow);
      // a scroll anywhere moves the target: scroll events do not bubble, so they are heard on the way down
      window.addEventListener('scroll', followTheRoom, true);
      visual?.addEventListener('resize', followTheWindow);
      visual?.addEventListener('scroll', followTheRoom);
      targetResized?.observe(targetElement);

      return () => {
        window.removeEventListener('resize', followTheWindow);
        window.removeEventListener('scroll', followTheRoom, true);
        visual?.removeEventListener('resize', followTheWindow);
        visual?.removeEventListener('scroll', followTheRoom);
        targetResized?.disconnect();

        if (frame !== null) {
          window.cancelAnimationFrame(frame);
        }
      };
    }, [keepPlacement, targetElement, popperElement, placement, baseOffsetY, offsetY, forceUpdate]);

    useUpdateEffect(() => {
      if (!mutationObserber.current && targetElement && state) {
        // Watch for changes in the target element
        const observer = new MutationObserver(() => {
          forceUpdate();
        });

        observer.observe(targetElement, {
          attributes: true,
          childList: true,
          subtree: true,
        });

        mutationObserber.current = observer;
      }
    }, [styles, attributes, state]);

    // Popover content commonly changes size after opening (for example when
    // an async preview replaces its skeleton). Popper's event listeners track
    // scrolling and the window's size, but neither the popover's own size nor
    // its target's. Recalculate deterministically whenever the rendered popover
    // resizes, so flip/preventOverflow can keep the whole surface inside the
    // viewport - and whenever its target does: a target that grows or shrinks
    // with no scroll and no window resize (its container resized, a label or a
    // font that loaded, a panel beside it collapsed) moves the edge the popover
    // is placed by, and the popover stayed where that edge had been, its width
    // too when it takes the target's (`useTargetWidth`). The mutation observer
    // below sees only changes inside the target, and the rect polling only the
    // first half second.
    //
    // The recalculation runs at the next frame, not inside the observer's
    // callback: Popper applies its position at once (react-popper renders it
    // with `flushSync`), and a new position can change the popover's size -
    // a layout change inside the callback that the browser must leave
    // unreported for the frame, which it reports as "ResizeObserver loop
    // completed with undelivered notifications" (in five Dropdown
    // stories, Select's and MultiSelect's). One recalculation per frame,
    // however many reports came in.
    useEffect(() => {
      resizeObserver.current?.disconnect();
      resizeObserver.current = null;
      if (!popperElement || typeof ResizeObserver === 'undefined') return undefined;

      let frame = 0;
      const observer = new ResizeObserver(() => {
        if (!frame) {
          frame = requestAnimationFrame(() => {
            frame = 0;
            forceUpdate?.();
          });
        }
      });
      observer.observe(popperElement);
      if (targetElement) observer.observe(targetElement);
      resizeObserver.current = observer;

      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        if (resizeObserver.current === observer) resizeObserver.current = null;
      };
    }, [forceUpdate, popperElement, targetElement]);

    // The arrow is drawn in the colour the body is ACTUALLY drawn in. It had a formula of its
    // own (the theme's main, lightened), while the body is a message whose surface is decided
    // elsewhere, so the arrow was a lighter triangle on a darker tooltip. Read the surface the
    // message drew and hand it to the arrow; the formula stays the fallback for a content
    // with no message of its own.
    //
    // Only for the body the popover draws itself (a tooltip's message). Content that brings its
    // own surface - a dropdown's menu panel - keeps its own edge, so it gets neither the hairline
    // nor a measured arrow, and a message somewhere inside it is not the popover's body.
    const ownBody = !noWrapper || isString(content);
    const hairline = flat && ownBody && !transparent;
    useEffect(() => {
      if (!popperElement) return undefined;
      const frame = requestAnimationFrame(() => {
        const surface = popperElement.querySelector('.reqore-popover-text');
        const style = surface ? getComputedStyle(surface) : undefined;
        const color = style?.backgroundColor ?? '';
        // A gradient body paints its colour as a background IMAGE, over a plain colour that is
        // not what you see (an orange effect popover's is grey): the formula, which reads the
        // gradient, stays the arrow's colour there.
        const painted = !!style && style.backgroundImage !== 'none';
        // Only a flat body: a bordered one (flat={false}) draws its edge in the arrow's
        // formula colour, and the arrow continues that border.
        if (hairline && !painted && color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') {
          popperElement.style.setProperty('--reqore-popover-surface', color);
        } else {
          popperElement.style.removeProperty('--reqore-popover-surface');
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [popperElement, content, intent, hairline, minimal, transparent, effect]);

    // Preserve the documented explicit update contract as a fallback for
    // content changes that do not affect the content box dimensions.
    useUpdateEffect(() => {
      forceUpdate?.();
    }, [updater]);

    // Stabilize the popover against ancestor CSS transitions that Popper's
    // scroll/resize listeners can't observe. When a popover opens inside a
    // Modal/Drawer that's still animating its `transform: scale(...)` in,
    // the trigger's `getBoundingClientRect()` shifts frame-by-frame but
    // fires no scroll/resize events, so the popover would stay anchored to
    // the trigger's rect at open-time and end up visibly offset once the
    // ancestor settles.
    //
    // Poll the trigger's rect for a short window after Popper attaches; if
    // it moves, force a re-layout. Stop as soon as it's stable for 3
    // consecutive frames, or after ~500ms — enough to cover typical
    // Modal/Drawer scale-in / slide-in durations without polling forever.
    useEffect(() => {
      if (!targetElement || !state) return undefined;
      let rafId: number | null = null;
      let stableFrames = 0;
      let elapsed = 0;
      let lastKey = '';
      const rectKey = (r: DOMRect) => `${r.x},${r.y},${r.width},${r.height}`;
      lastKey = rectKey(targetElement.getBoundingClientRect());
      const tick = (prev: number) => {
        rafId = requestAnimationFrame((now) => {
          const dt = now - prev;
          elapsed += dt;
          const key = rectKey(targetElement.getBoundingClientRect());
          if (key === lastKey) {
            stableFrames += 1;
          } else {
            lastKey = key;
            stableFrames = 0;
            forceUpdate();
          }
          if (stableFrames < 3 && elapsed < 500) {
            tick(now);
          } else {
            rafId = null;
          }
        });
      };
      rafId = requestAnimationFrame((now) => tick(now));
      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
      };
    }, [targetElement, !!state, forceUpdate]);

    useUnmount(() => {
      mutationObserber.current?.disconnect();
      resizeObserver.current?.disconnect();
    });

    useEffect(() => {
      if (popperRef.current) {
        onPopperUpdate?.(cloneDeep(popperRef));
      }
    }, [popperRef]);

    useEffect(() => {
      if (attributes.popper?.['data-popper-reference-hidden']) {
        onPopperClose?.();
      }
    }, [attributes.popper]);

    /* Getting the x and y values from the transform property of the popper element. */
    const translateValues = useMemo(
      () =>
        styles.popper.transform
          ?.replace('translate3d(', '')
          .replace('translate(', '')
          .replace(')', '')
          .split(',')
          .map((axis) => {
            const scale = uiScale;
            let modifiedAxis = parseInt(axis, 10);

            if (scale || scale === 0) {
              modifiedAxis =
                parseInt(axis, 10) < 0 ? parseInt(axis, 10) * scale : parseInt(axis, 10) / scale;
            }

            return modifiedAxis;
          }),
      [styles.popper.transform, uiScale]
    );

    const arrowStyle = useMemo(() => {
      if (uiScale === undefined) {
        return styles.arrow;
      }

      const scaleAxisValue = (value: number | string | undefined) => {
        if (value === undefined) {
          return value;
        }

        const numericValue = typeof value === 'number' ? value : Number.parseFloat(value);

        if (Number.isNaN(numericValue)) {
          return value;
        }

        const scaledValue = numericValue < 0 ? numericValue * uiScale : numericValue / uiScale;

        return typeof value === 'number' ? scaledValue : `${scaledValue}px`;
      };

      return {
        ...styles.arrow,
        left: scaleAxisValue(styles.arrow.left),
        top: scaleAxisValue(styles.arrow.top),
      };
    }, [styles.arrow, uiScale]);

    const style = useMemo(
      () => ({
        ...styles.popper,
        transform: `translate(${translateValues?.[0] || 0}px, ${translateValues?.[1] || 0}px)`,
        width: useTargetWidth && (targetElement?.getBoundingClientRect()?.width || undefined),
      }),
      [styles.popper, useTargetWidth, targetElement, translateValues]
    );

    const handleRef = useCallback((el) => {
      setPopperElement(el);
      popperRef.current = el;
    }, []);

    return createPortal(
      <ReqoreThemeProvider>
        <StyledPopoverWrapper
          interactive={interactive}
          maxWidth={maxWidth}
          minWidth={minWidth}
          maxHeight={maxHeight ?? roomBelow}
          transparent={transparent}
          effect={effect}
          isOpaque={!transparent && !minimal}
          intent={intent}
          flat={flat}
          noWrapper={noWrapper}
          $hairline={hairline}
          dim={flat && !transparent && !effect && minimal}
          className='reqore-popover-content'
          ref={handleRef}
          style={style}
          animate={animations?.popovers}
          id={id}
          onMouseEnter={onPopoverMouseEnter}
          onMouseLeave={onPopoverMouseLeave}
          {...attributes.popper}
        >
          {!noArrow && !transparent ? (
            <StyledPopoverArrow ref={setArrowElement} style={arrowStyle} data-popper-arrow />
          ) : null}
          <StyledPopoverContent $capped={!!(maxHeight ?? roomBelow)}>
            {!noWrapper || isString(content) ? (
              <ReqoreMessage
                opaque={!transparent && !minimal}
                className='reqore-popover-text'
                intent={intent}
                title={title}
                icon={icon}
                minimal={transparent}
                flat={flat || transparent}
                effect={effect}
                backgroundBlur={backgroundBlur}
              >
                {content}
              </ReqoreMessage>
            ) : (
              <>
                {React.Children.map(content, (child) =>
                  child
                    ? // A DOM element cannot use it, and React would warn about the prop.
                      React.isValidElement(child) && typeof child.type === 'string'
                      ? child
                      : React.cloneElement(child, {
                          closePopover,
                        })
                    : null
                )}
              </>
            )}
          </StyledPopoverContent>
        </StyledPopoverWrapper>
      </ReqoreThemeProvider>,
      document.querySelector(customPortalId || '#reqore-portal')!
    );
  }
);

export default InternalPopover;
