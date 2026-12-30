import { DebouncedFunc, debounce } from 'lodash';
import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLatest, useMount, useUnmount } from 'react-use';
import { css } from 'styled-components';
import { ReqoreButton, ReqoreDrawer } from '../..';
import { reqoreMedia } from '../../constants/breakpoints';
import {
  CONTROL_GROUP_COLLAPSE_VARIABLE,
  CONTROL_GROUP_STICKY_Z_INDEX,
} from '../../constants/controlGroup';
import { GAP_FROM_SIZE, RADIUS_FROM_SIZE, TSizes } from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import { ReqoreTypeScaleScope } from '../../containers/ThemeProvider';
import {
  IReqoreControlGroupContext,
  ReqoreControlGroupContext,
} from '../../context/ControlGroupContext';
import { getMainBackgroundColor } from '../../helpers/colors';
import {
  everyChildShowsWhole,
  getScrollableAncestor,
  getScrollportInset,
  getSurfaceBehind,
  readWithoutTapAreas,
} from '../../helpers/layout';
import styled, { omitStyleProps } from '../../helpers/styled';
import { useCloneThroughFragments } from '../../hooks/useCloneThroughFragments';
import { TAP_AREA_ATTRIBUTE } from '../../styles';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreMinimal,
  IWithReqoreSize,
} from '../../types/global';
import { IReqoreButtonProps } from '../Button';
import { StyledEffect } from '../Effect';
import { StyledHeader } from '../Header';
import ReqoreMenuDivider from '../Menu/divider';
import { StyledParagraph } from '../Paragraph';

export interface IReqoreControlGroupComponentProps
  extends IWithReqoreFlat,
    IWithReqoreSize,
    IWithReqoreMinimal,
    IReqoreIntent,
    IWithReqoreFluid,
    IWithReqoreCustomTheme,
    IWithReqoreEffect {
  stack?: boolean;
  /**
   * Draw a hairline at each seam of a stack's flat children (`stack`): a flat child has no border, so two of them
   * side by side meet with nothing between them. Off by default: the joined children then read as one control,
   * as a segmented pick or an entry with its own action does. A nested group follows its parent's.
   */
  seams?: boolean;
  fixed?: boolean;
  rounded?: boolean;
  responsive?: boolean;
  gapSize?: TSizes;
  /*
   * Whether the contents of the control group should be stacked vertically
   */
  vertical?: boolean;
  verticalAlign?: 'flex-start' | 'center' | 'flex-end';
  horizontalAlign?: 'flex-start' | 'center' | 'flex-end';
  spaceBetween?: boolean;
  wrap?: boolean;
  isInsideStackGroup?: boolean;
  isInsideVerticalGroup?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  isLastInFirstGroup?: boolean;
  isLastInLastGroup?: boolean;
  isFirstInLastGroup?: boolean;
  isMasterGroupRounded?: boolean;
  childrenCount?: number;
  childId?: number;
  isChild?: boolean;
  isFirstGroup?: boolean;
  isLastGroup?: boolean;
  fill?: boolean;
  overflowButtonProps?: IReqoreButtonProps;
  /**
   * The children of a `responsive` group that are in its "⋯", by their place among the children it draws (holes left
   * out), in the order the menu lists them. Given, even empty, the group folds these and nothing else, and does not
   * measure itself: for a host that decides from more than the group's own row (a panel keeps its main action out of
   * the menu for as long as it can).
   */
  folded?: readonly number[];
  /** Those of `folded` the menu sets apart: under a line of their own, after everything else (a Delete). */
  foldedApart?: readonly number[];
  /**
   * Label for the drawer that lists the group's hidden overflow items.
   * Defaults to `'Hidden items'`. Override to translate the drawer heading
   * shown when a responsive control group collapses items into a menu.
   */
  hiddenItemsLabel?: string;
  /**
   * Keep the group pinned to the top of the area it scrolls in: `true` at its top, or a number of px below it
   * (under something pinned above it). The line is the area's top edge, not below its padding, as a panel's
   * sticky title pins. Pinned, the group spans the line it sits on and paints the colour behind it, so what
   * scrolls under it does not show through or beside it and at rest nothing changes, and it is drawn over a
   * table's pinned columns and a sticky title.
   */
  sticky?: boolean | number;
  /**
   * Told whether every child shows whole: none drawn past the group's left or right edge, and no words cut by
   * their ellipsis (a button's label, a tag's). Told once the group is drawn, then each time the answer changes:
   * as the group or a child is resized, a child comes or goes, or words change. Told in the frame after the
   * change, so a host that answers by moving a child elsewhere (into a menu) does not move the layout inside
   * the measurement that told it. In a `responsive` group it follows what the row still shows.
   */
  onFitChange?: (fits: boolean) => void;
}

export interface IReqoreControlGroupProps
  extends React.HTMLAttributes<HTMLDivElement>,
    IReqoreControlGroupComponentProps {
  children: any;
}

export interface IReqoreControlGroupStyle extends IReqoreControlGroupProps {
  theme: IReqoreTheme;
  /** Pinned (`sticky`): the px from the scroll area's content top to the line it pins to. */
  $stickyTop?: number;
  /** Pinned: the colour behind the group, painted under its children. */
  $surface?: string;
  /** `responsive`: what does not fit goes into its "⋯", and until then it scrolls sideways, never past its edge. */
  $responsive?: boolean;
}

export const StyledReqoreControlGroup = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    'fill',
    'fixed',
    'fluid',
    'gapSize',
    'horizontalAlign',
    'rounded',
    'spaceBetween',
    'stack',
    'vertical',
    'verticalAlign',
    'wrap'
  ),
})<IReqoreControlGroupStyle>`
  display: flex;
  flex: ${({ fluid, fixed }) => (fixed ? '0 0 auto' : fluid ? undefined : '0 0 auto')};
  width: ${({ fluid, fixed }) => (fluid && !fixed ? '100%' : undefined)};
  justify-content: ${({ fluid, vertical, spaceBetween }) =>
    vertical && fluid
      ? spaceBetween
        ? 'space-between'
        : 'stretch'
      : !vertical && spaceBetween
      ? 'space-between'
      : undefined};
  align-items: ${({ vertical, fluid, horizontalAlign, spaceBetween }) =>
    vertical
      ? fluid
        ? spaceBetween
          ? 'space-between'
          : 'stretch'
        : horizontalAlign
      : vertical && spaceBetween
      ? 'space-between'
      : undefined};
  flex-flow: ${({ vertical }) => (vertical ? 'column' : 'row')};
  gap: ${({ gapSize, stack }) => (!stack ? `${GAP_FROM_SIZE[gapSize]}px` : undefined)};
  flex-wrap: ${({ wrap }) => (wrap ? 'wrap' : 'nowrap')};

  // If the group has the fill prop,
  // we need to make sure that the children are vertically stretched
  // kind of like 'fluid' but vertically
  // ! Only works when the group is horizontal & wrap is false
  ${({ fill, vertical }) => {
    if (fill && !vertical) {
      return css`
        > * {
          max-height: 100% !important;
          height: unset !important;
          align-self: stretch !important;
        }
      `;
    }

    return undefined;
  }}

  > *, > ${StyledParagraph}, > ${StyledHeader} {
    margin-top: ${({ fill, verticalAlign }) =>
      !fill && (verticalAlign === 'flex-end' || verticalAlign === 'center') ? 'auto' : undefined};
    margin-bottom: ${({ fill, verticalAlign }) =>
      !fill && (verticalAlign === 'flex-start' || verticalAlign === 'center') ? 'auto' : undefined};
    margin-right: ${({ horizontalAlign }) => (horizontalAlign === 'center' ? 'auto' : undefined)};

    ${({ vertical }) =>
      vertical &&
      css`
        margin-left: ${({ horizontalAlign }) =>
          horizontalAlign === 'flex-end' || horizontalAlign === 'center' ? 'auto' : undefined};
      `}
  }

  ${({ vertical }) =>
    !vertical &&
    css`
      > *:first-child {
        margin-left: ${({ horizontalAlign }) =>
          horizontalAlign === 'flex-end' || horizontalAlign === 'center' ? 'auto' : undefined};
      }
    `}

  ${({ $stickyTop, $surface, theme }) =>
    $stickyTop !== undefined &&
    css`
      position: sticky;
      top: ${$stickyTop}px;
      /* across the whole line it sits on, so what scrolls under it does not show beside its children */
      align-self: stretch;
      z-index: ${CONTROL_GROUP_STICKY_Z_INDEX};
      background-color: ${$surface ?? getMainBackgroundColor(theme)};
    `}

  ${({ stack, wrap }) => {
    if (!stack) return undefined;

    return css`
      ${wrap ? 'padding: 1px 0 0 1px;' : ''}

      > * {
        border-radius: 0;
        position: relative;

        &:focus-within {
          z-index: 1;
        }

        @media ${reqoreMedia.hover} {
          &:hover {
            z-index: 1;
          }
        }
      }
    `;
  }}

  ${({ $responsive }) =>
    $responsive &&
    css`
      overflow-x: auto;

      /* A finger's area past a control's edge (tapArea) is neither cut by the group nor scrolls it: under a
         coarse pointer a group holding one draws all it holds. It still shrinks below what it holds, as a
         scroll container does, so the fold sees what does not fit. */
      @media ${reqoreMedia.coarsePointer} {
        &:has([${TAP_AREA_ATTRIBUTE}]) {
          overflow: visible;
          min-width: 0;
        }
      }
    `}
`;

/** Tells a pinned group (`sticky`) the theme it is in, and each one after it. Draws nothing. */
const PinnedThemeListener = memo(({ onTheme }: { onTheme: (theme: IReqoreTheme) => void }) => {
  const theme = useReqoreTheme();

  useLayoutEffect(() => onTheme(theme), [theme, onTheme]);

  return null;
});

/** A group that is not pinned: nothing measured. */
const NOT_PINNED: { inset: number; surface?: string } = Object.freeze({ inset: 0 });

/**
 * Drops keys whose value is `undefined`, so a prop the group has nothing to say
 * about is *absent* from the cloned child rather than present-and-undefined.
 *
 * The difference matters for one kind of child and matters a lot: a custom
 * component that gives a prop a default and then spreads the props it was
 * handed onto the element underneath. Spreading `{ minimal: undefined }` over
 * that default destroys it, so the child renders solid where every sibling in
 * the group is minimal — and no prop the caller can pass will fix it, because
 * the group is the thing overwriting it.
 *
 * For a plain Reqore child this changes nothing: those read their own props
 * with their own defaults, where an absent key and an undefined one are the
 * same thing.
 */
/**
 * The hairline between two flat children joined in a stack (`seams`). A flat child has no border, so two of them
 * side by side meet with nothing between them and read as one wide button with two labels. The line is drawn
 * inside the child (an inset shadow), so it takes no room, and it is a shade darker than the child's own fill: a
 * wash of black, which darkens a dark fill and a light one alike and follows a custom theme without the group
 * reading it.
 */
const STACK_SEAM_COLOR = 'rgba(0, 0, 0, 0.3)';
const STACK_SEAM_ACROSS = `inset 1px 0 0 0 ${STACK_SEAM_COLOR}`;
const STACK_SEAM_DOWN = `inset 0 1px 0 0 ${STACK_SEAM_COLOR}`;

/** A group folded to its "⋯" alone keeps that button's width: one object, for the memoised group. */
const FOLDED_AWAY_STYLE: React.CSSProperties = { minWidth: 'max-content' };

const definedOnly = <T extends Record<string, any>>(props: T): Partial<T> => {
  const rv: Partial<T> = {};
  for (const key of Object.keys(props) as (keyof T)[]) {
    if (props[key] !== undefined) {
      rv[key] = props[key];
    }
  }
  return rv;
};

const ReqoreControlGroup = memo(
  forwardRef<HTMLDivElement, IReqoreControlGroupProps>(({
    children,
    className,
    minimal,
    size = 'normal',
    gapSize = 'normal',
    fluid,
    flat,
    fixed,
    fill,
    rounded = true,
    wrap,
    stack,
    seams = false,
    isInsideStackGroup,
    isInsideVerticalGroup,
    isMasterGroupRounded,
    intent,
    customTheme,
    isFirst,
    isLast,
    vertical,
    childrenCount,
    childId,
    isChild,
    isFirstGroup,
    isLastGroup,
    verticalAlign,
    horizontalAlign = 'flex-start',
    responsive,
    overflowButtonProps,
    hiddenItemsLabel = 'Hidden items',
    folded,
    foldedApart,
    sticky,
    onFitChange,
    ...rest
  }, externalRef) => {
    const isStack = stack || isInsideStackGroup;
    const isVertical = vertical || isInsideVerticalGroup;

    const [overflowingChildren, setOverflowingChildren] = useState<number | undefined>(0);
    const [lastReSize, setLastReSize] = useState<number>(0);
    const [isOverflownDialogOpen, setIsOverflownDialogOpen] = useState<boolean>(false);
    const observer = useRef<ResizeObserver | null>(null);
    const onResize = useRef<DebouncedFunc<() => void> | null>(null);
    /** The sizes the group's own last fold left behind; see `getLayoutSignature`. */
    const lastSettledLayout = useRef<string | undefined>(undefined);
    const ref = useRef<HTMLDivElement>(null);

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        if (typeof externalRef === 'function') {
          externalRef(node);
        } else if (externalRef) {
          (externalRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [externalRef]
    );

    /**
     * What the fold takes from: the children as React renders them - nested arrays flattened, and the
     * holes a caller leaves (`null`, `false`, `undefined`: an action it decided not to render) left out.
     *
     * The row, the overflow menu and the count all read this one list. The row used to slice the raw
     * `children` array while the menu took from `React.Children.toArray(children)`, so a hole put a child
     * in both the row and the menu, a group with one child (not an array) threw at its first fold
     * (`children.slice` is not a function), and nothing said when there was nothing left to fold.
     */
    const foldable = useMemo(() => React.Children.toArray(children), [children]);

    /** The host says what is in the menu (`folded`): the group's own fold rests, and starts afresh if the host stops. */
    const hostFolds = folded !== undefined;

    useEffect(() => {
      if (hostFolds) {
        setOverflowingChildren(0);
      }
    }, [hostFolds]);

    const realChildCount = useMemo((): number => {
      let count = 0;

      const countChildren = (children: React.ReactNode) =>
        React.Children.forEach(children, (child: any) => {
          if (child && React.isValidElement(child)) {
            if (child.type === React.Fragment) {
              // just compare to `React.Fragment`
              countChildren((child.props as any).children);
            } else {
              count++;
            }
          }
        });

      countChildren(children);

      return count < 0 ? 0 : count;
    }, [children]);

    /* What the group tells its children (`useReqoreControlGroup`). */
    const groupContext = useMemo<IReqoreControlGroupContext>(
      () => ({ size, vertical: !!isVertical, stack: !!isStack, childrenCount: realChildCount }),
      [size, isVertical, isStack, realChildCount]
    );

    /* Pinned (`sticky`): the line it pins to and the colour it paints. Sticky resolves below the scroll area's
       padding, and what scrolls under the group showed through that gap above it, so the padding is taken off
       its top, as a panel's sticky title does. Measured again as the area is resized (its padding can follow
       the window) and with the theme (the colour behind follows it), which only a pinned group listens to
       (`PinnedThemeListener`): read here, every group on the page drew again whenever the theme did. */
    const stickyLine = sticky === true ? 0 : typeof sticky === 'number' ? sticky : undefined;
    const [theme, setTheme] = useState<IReqoreTheme | undefined>(undefined);
    const [stickyPlace, setStickyPlace] = useState<{ inset: number; surface?: string }>(NOT_PINNED);

    useLayoutEffect(() => {
      const element = ref.current;
      if (stickyLine === undefined || !element) return undefined;
      const scrollArea = getScrollableAncestor(element);
      let frame = 0;
      const place = () => {
        frame = 0;
        const inset = getScrollportInset(scrollArea).padding;
        const surface = getSurfaceBehind(element);
        setStickyPlace((placed) =>
          placed.inset === inset && placed.surface === surface ? placed : { inset, surface }
        );
      };
      place();
      // a resize moves the group in the next frame, not inside the callback that reported it
      const later = () => {
        if (!frame) frame = requestAnimationFrame(place);
      };
      const resizes =
        scrollArea && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(later) : undefined;
      if (scrollArea) resizes?.observe(scrollArea);
      window.addEventListener('resize', later, { passive: true });
      return () => {
        resizes?.disconnect();
        window.removeEventListener('resize', later);
        if (frame) cancelAnimationFrame(frame);
      };
    }, [stickyLine, theme]);

    /* `onFitChange`: measured in the frame after the change, told only when the answer changes. */
    const onFit = useLatest(onFitChange);
    const tellsFit = !!onFitChange;

    useEffect(() => {
      const element = ref.current;
      if (!tellsFit || !element) return undefined;
      let frame = 0;
      let told: boolean | undefined;
      const tell = () => {
        frame = 0;
        const fits = everyChildShowsWhole(element);
        if (fits !== told) {
          told = fits;
          onFit.current?.(fits);
        }
      };
      const later = () => {
        if (!frame) frame = requestAnimationFrame(tell);
      };
      const resizes = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(later) : undefined;
      const watchChildren = () => {
        resizes?.disconnect();
        resizes?.observe(element);
        Array.from(element.children).forEach((child) => resizes?.observe(child));
      };
      watchChildren();
      const changes =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver((records) => {
              if (records.some((record) => record.target === element && record.type === 'childList')) {
                watchChildren();
              }
              later();
            })
          : undefined;
      changes?.observe(element, { childList: true, subtree: true, characterData: true });
      tell();
      return () => {
        resizes?.disconnect();
        changes?.disconnect();
        if (frame) cancelAnimationFrame(frame);
      };
    }, [tellsFit, onFit]);

    const checkIfOverflowing = useCallback(() => {
      const element = ref.current;

      return (
        element &&
        // At 40px too: a panel floors its folding group there, and a group at its floor that
        // stopped measuring kept what it had not folded yet, cut off by the group's edge.
        element.clientWidth >= 40 &&
        !vertical &&
        responsive &&
        !hostFolds &&
        // a finger's area past a control's edge is no overflow
        readWithoutTapAreas(element, () => element.scrollWidth > element.clientWidth)
      );
    }, [vertical, responsive, children, hostFolds]);

    /**
     * The two sizes a fold depends on, as one comparable value: how much room
     * the container is granting, and how much of it the group is taking.
     *
     * Both are needed, and neither on its own would do.
     *
     * The group's own width is the only thing that can report a sibling growing
     * beside it — a panel title getting longer takes room away from the action
     * group without the header changing size at all. But it CANNOT report the
     * container growing: a folded group is only as wide as the one button it is
     * showing, so widening the window around it leaves its own box untouched
     * and it would stay folded forever.
     *
     * The container's width reports exactly that, and is unmoved by anything
     * the group does to its own contents — unless the container is itself
     * sized by the group, which is what the comparison below is for.
     */
    const getLayoutSignature = useCallback((): string | undefined => {
      const element = ref.current;

      if (!element) {
        return undefined;
      }

      return `${element.parentElement?.clientWidth ?? -1}:${element.clientWidth}`;
    }, []);

    /**
     * Remembers the layout the group's own fold produced, before the browser
     * gets a chance to report it back.
     *
     * Folding a child away changes the group's width, and the group watches its
     * own width — so without this the fold undoes itself: the observer fires,
     * every folded child goes back, the group measures itself as overflowing,
     * folds again, resizes again, forever. Recording the sizes here, in a
     * layout effect that runs the moment the fold is in the DOM, lets the
     * observer tell the group's own doing (sizes it already knows about) from
     * news it has not heard yet (any other pair of numbers).
     *
     * This runs only for a group that can actually fold: reading `clientWidth`
     * forces layout, and control groups are everywhere.
     */
    useLayoutEffect(() => {
      if (vertical || !responsive) {
        return;
      }

      lastSettledLayout.current = getLayoutSignature();
    }, [overflowingChildren, vertical, responsive, getLayoutSignature]);

    useMount(() => {
      if (!vertical && responsive) {
        if ('ResizeObserver' in window && ref.current) {
          onResize.current = debounce(() => {
            if (!ref.current) {
              return;
            }

            const layout = getLayoutSignature();

            // The group's own fold, coming back around. Nothing outside the
            // group has moved since it folded, so putting the folded children
            // back would only make it fold them again.
            if (layout === lastSettledLayout.current) {
              return;
            }

            lastSettledLayout.current = layout;

            // Something outside the group moved: start from everything shown
            // and let the measurement below decide what has to go.
            setOverflowingChildren(0);
            setLastReSize(ref.current.clientWidth);
          }, 200);

          observer.current = new ResizeObserver(onResize.current);
          observer.current.observe(ref.current);

          // The container carries the news the group's own box cannot; see
          // `getLayoutSignature`.
          if (ref.current.parentElement) {
            observer.current.observe(ref.current.parentElement);
          }
        }
      }
    });

    useUnmount(() => {
      // Cancel first: a debounced callback still in flight would otherwise run
      // against an unmounted group.
      onResize.current?.cancel();
      observer.current?.disconnect();
    });

    useEffect(() => {
      // Is the control group still overflowing?
      //
      // This counts up one child at a time and stops when the row fits, or when there is nothing left in
      // the row to fold: every child is in the menu. A group that still does not fit then - the overflow
      // button alone is wider than the room it has (a labelled or large button, a narrow container) - has
      // nothing more a fold could take, and counting on rendered the same row again and measured it again,
      // forever: a render loop that froze a page under `act`.
      if (
        (overflowingChildren || overflowingChildren === 0) &&
        overflowingChildren < foldable.length &&
        checkIfOverflowing()
      ) {
        setOverflowingChildren(overflowingChildren + 1);
      }

      // Hide the dialog if the group was resized and the dialog was open
      if (overflowingChildren === 0) {
        setIsOverflownDialogOpen(false);
      }
    }, [overflowingChildren, lastReSize, checkIfOverflowing, foldable.length]);

    const getIsFirst = (index: number): boolean => {
      return !isInsideStackGroup || childrenCount === 1
        ? index === 0
        : (isFirst || isFirst !== false) && index === 0;
    };
    const getIsLast = (index: number): boolean => {
      return !isInsideStackGroup
        ? index === realChildCount - 1
        : (isLast || isLast !== false) && index === realChildCount - 1;
    };
    const getIsLastInFirstGroup = (index: number): boolean => {
      return !isInsideStackGroup
        ? index === 0
        : isFirstGroup && (isLast || isLast !== false) && index === realChildCount - 1;
    };
    const getIsFirstInLastGroup = (index: number): boolean => {
      return !isInsideStackGroup
        ? index === realChildCount - 1
        : isLastGroup && (isFirst || isFirst !== false) && childId === 1 && index === 0;
    };
    const getIsLastInLastGroup = (index: number): boolean => {
      return !isInsideStackGroup
        ? index === realChildCount - 1
        : isLastGroup && (isLast || isLast !== false) && index === realChildCount - 1;
    };

    const getBorderTopLeftRadius = (
      index: number,
      isChildRounded?: boolean
    ): number | undefined => {
      if (isMasterGroupRounded === false || isChildRounded === false) {
        return undefined;
      }

      const _isFirstGroup =
        !isInsideStackGroup || childrenCount === 1 ? true : isChild ? isFirstGroup : index === 0;

      // If this is the first item
      if (_isFirstGroup && getIsFirst(index)) {
        return RADIUS_FROM_SIZE[size];
      }

      return undefined;
    };

    const getBorderTopRightRadius = (
      index: number,
      isChildRounded?: boolean
    ): number | undefined => {
      if (isMasterGroupRounded === false || isChildRounded === false) {
        return undefined;
      }

      // If this group is not vertical we need to style the very last item
      if (!isVertical || !isStack) {
        const _isLastGroup =
          !isInsideStackGroup || childrenCount === 1
            ? true
            : isChild
            ? isLastGroup
            : index === realChildCount - 1;

        if (_isLastGroup && getIsLast(index)) {
          return RADIUS_FROM_SIZE[size];
        }

        return undefined;
      }

      // This border only needs to apply when this group is vertical
      // AND this item is the last item of the first group
      if (getIsLastInFirstGroup(index)) {
        return RADIUS_FROM_SIZE[size];
      }

      return undefined;
    };

    const getBorderBottomLeftRadius = (
      index: number,
      isChildRounded?: boolean
    ): number | undefined => {
      if (isMasterGroupRounded === false || isChildRounded === false) {
        return undefined;
      }

      // If this group is not vertical we need to style the very first item
      if (!isVertical || !isStack) {
        const _isFirstGroup =
          !isInsideStackGroup || childrenCount === 1 ? true : isChild ? isFirstGroup : index === 0;

        if (_isFirstGroup && getIsFirst(index)) {
          return RADIUS_FROM_SIZE[size];
        }

        return undefined;
      }

      // This border only needs to apply when this group is vertical
      // AND this item is the first item of the last group
      if (getIsFirstInLastGroup(index)) {
        return RADIUS_FROM_SIZE[size];
      }

      return undefined;
    };

    const getBorderBottomRightRadius = (
      index: number,
      isChildRounded?: boolean
    ): number | undefined => {
      if (isMasterGroupRounded === false || isChildRounded === false) {
        return undefined;
      }

      const _isLastGroup =
        !isInsideStackGroup || childrenCount === 1
          ? true
          : isChild
          ? isLastGroup
          : index === realChildCount - 1;

      // If this is the last item
      if (_isLastGroup && getIsLast(index)) {
        return RADIUS_FROM_SIZE[size];
      }

      return undefined;
    };

    /* A child keeps its own key: React.Children.map already keys each child by it (or by its
       place when it has none). A key set here is joined to that one, so the child's place used to
       become part of its key, and an element added before a keyed child remounted it, losing its
       state and focus. Only an explicit `reactKey` replaces the key. */
    const { clone } = useCloneThroughFragments(
      (props, _index, index, childType) => {
        const isIntrinsicElement = typeof childType === 'string';
        let newProps: any = isIntrinsicElement
          ? {
              ...props,
              key: props?.reactKey,
            }
          : {
              ...props,
              key: props?.reactKey,
              // Keep in step with `REQORE_CONTROL_GROUP_CHILD_PROPS`, which the children use to
              // keep these off the DOM.
              ...definedOnly({
                minimal: props?.minimal ?? minimal,
                size: props?.size || size,
                flat: props?.flat ?? flat,
                fluid: props?.fluid ?? fluid,
                fixed: props?.fixed ?? fixed,
                fill: props?.fill ?? fill,
                spaceBetween: props?.spaceBetween ?? false,
                stack: props?.stack ?? isStack,
                intent: props?.intent || intent,
                customTheme: props?.customTheme || customTheme,
              }),
            };

        if (isStack) {
          const childIsFlat = props?.flat ?? flat;
          const needsCollapse = !childIsFlat;
          const isFirstChild = index === 0;

          const collapseMargin = needsCollapse
            ? wrap
              ? {
                  marginTop: -1,
                  marginLeft: -1,
                  // A child sized by its content needs 1px more than the group's content box, which
                  // the margin above pulls it over. One that fills its row does not: the rows of a
                  // stack line up with what `width: 100%` gives a group among them. See
                  // `CONTROL_GROUP_COLLAPSE_VARIABLE`.
                  ...(props?.style?.marginLeft === undefined &&
                  !((props?.fluid ?? fluid) && !(props?.fixed ?? fixed))
                    ? { [CONTROL_GROUP_COLLAPSE_VARIABLE]: '1px' }
                    : {}),
                }
              : !isFirstChild
                ? isVertical
                  ? { marginTop: -1 }
                  : { marginLeft: -1 }
                : {}
            : {};

          // The seam, where the group asks for it (`seams`): on every flat child but the first, on its leading
          // edge (left in a row, top in a column).
          // Not in a group that wraps (its rows have no single leading edge), not on a minimal child (it has no
          // fill to join), not on a child with an intent (an intent drawn as an outline is a shadow of its own),
          // and never over a shadow the child is given.
          const seam =
            seams &&
            childIsFlat &&
            !wrap &&
            !isFirstChild &&
            !(props?.minimal ?? minimal) &&
            !(props?.intent || intent) &&
            props?.style?.boxShadow === undefined
              ? { boxShadow: isVertical ? STACK_SEAM_DOWN : STACK_SEAM_ACROSS }
              : {};

          newProps = {
            ...newProps,
            style: {
              ...collapseMargin,
              ...seam,
              // Squared corners are injected as an explicit `0` (not `undefined`)
              // so the inline style wins over a child's own border-radius — most
              // importantly `pill`, whose large styled-components radius otherwise
              // survives the stack and scallops the row into "teeth". End caps
              // still round to the group radius; only the joined edges go square.
              borderTopLeftRadius: getBorderTopLeftRadius(index, props?.rounded) ?? 0,
              borderBottomLeftRadius: getBorderBottomLeftRadius(index, props?.rounded) ?? 0,
              borderTopRightRadius: getBorderTopRightRadius(index, props?.rounded) ?? 0,
              borderBottomRightRadius: getBorderBottomRightRadius(index, props?.rounded) ?? 0,
              ...(props?.style || {}),
            },
            // Also in `REQORE_CONTROL_GROUP_CHILD_PROPS`.
            ...(!isIntrinsicElement
              ? {
                  isChild: true,
                  rounded: isMasterGroupRounded === false ? false : !isStack,
                  isMasterGroupRounded: isChild ? isMasterGroupRounded : rounded,
                  isInsideStackGroup: isStack,
                  isInsideVerticalGroup: isVertical,
                  // a nested group follows its parent's seams; nothing else is handed them
                  ...(childType === ReqoreControlGroup && seams && props?.seams === undefined
                    ? { seams }
                    : {}),
                  isFirst: isChild ? getIsFirst(index) : undefined,
                  isLast: isChild ? getIsLast(index) : undefined,
                  isLastInFirstGroup: getIsLastInFirstGroup(index),
                  isLastInLastGroup: getIsLastInLastGroup(index),
                  isFirstInLastGroup: getIsFirstInLastGroup(index),
                  childrenCount: realChildCount,
                  childId: index + 1,
                  isFirstGroup: isChild ? isFirstGroup : index === 0,
                  isLastGroup: isChild ? isLastGroup : index === realChildCount - 1,
                }
              : {}),
          };
        }

        return newProps;
      },
      [
        children,
        isStack,
        isVertical,
        isChild,
        isLastGroup,
        isFirstGroup,
        realChildCount,
        fluid,
        flat,
        minimal,
        size,
        intent,
        rounded,
        fixed,
        fill,
        customTheme,
        isMasterGroupRounded,
        wrap,
        seams,
      ]
    );

    const foldedKey = folded?.join(',');
    const isFolded = useCallback(
      (index: number) =>
        hostFolds ? !!folded?.includes(index) : index < (overflowingChildren ?? 0),
      // `foldedKey` is what `folded` says: a host may hand over a new array at every render
      [hostFolds, foldedKey, overflowingChildren]
    );
    const hasFolded = !!responsive && foldable.some((_child, index) => isFolded(index));

    // Everything that can fold has: only the "⋯" is left in the row.
    const foldedAway =
      !!responsive &&
      !vertical &&
      foldable.length > 0 &&
      foldable.every((_child, index) => isFolded(index));

    // Get the overflown children
    const apartKey = foldedApart?.join(',');
    const overflownChildren = useMemo(
      () =>
        folded
          ? folded
              .filter((index) => !foldedApart?.includes(index))
              .flatMap((index) => foldable[index] ?? [])
          : foldable.filter((_child, index) => isFolded(index)),
      // `foldedKey` and `apartKey` are what the two lists say
      [foldable, isFolded, foldedKey, apartKey]
    );
    const childrenApart = useMemo(
      () => (foldedApart ?? []).flatMap((index) => foldable[index] ?? []),
      [foldable, apartKey]
    );

    /* The row: what is not in the menu, and the menu. A group that can fold draws its children from the one flat list
       whether or not any is in the menu, so each keeps its key as the menu comes and goes: in a list of their own beside
       it, every one of them was a new element then, and the one with the focus lost it. */
    const _children = useMemo(
      () =>
        hasFolded
          ? [
              ...foldable.filter((_child, index) => !isFolded(index)),
              <ReqoreButton
                key='control-group-menu'
                className='reqore-control-group-overflow'
                icon='MenuLine'
                customTheme={customTheme}
                tooltip={{
                  handler: 'click',
                  content: childrenApart.length ? (
                    <ReqoreControlGroup vertical fluid>
                      {overflownChildren.length ? (
                        <ReqoreControlGroup fluid wrap>
                          {overflownChildren}
                        </ReqoreControlGroup>
                      ) : null}
                      {overflownChildren.length ? <ReqoreMenuDivider line size='small' /> : null}
                      <ReqoreControlGroup fluid wrap>
                        {childrenApart}
                      </ReqoreControlGroup>
                    </ReqoreControlGroup>
                  ) : (
                    <ReqoreControlGroup fluid wrap>
                      {overflownChildren}
                    </ReqoreControlGroup>
                  ),
                }}
                active={isOverflownDialogOpen}
                fixed
                onClick={(e) => e.stopPropagation()}
                {...overflowButtonProps}
              />,
            ]
          : responsive
          ? foldable
          : children,
      [
        children,
        responsive,
        foldable,
        hasFolded,
        isFolded,
        overflownChildren,
        childrenApart,
        customTheme,
        overflowButtonProps,
        isOverflownDialogOpen,
      ]
    );

    return (
      <>
        {isOverflownDialogOpen ? (
          <ReqoreDrawer
            isOpen
            onClose={() => setIsOverflownDialogOpen(false)}
            flat
            floating
            minimal
            position='bottom'
            hasBackdrop={false}
            label={hiddenItemsLabel}
            minSize='100px'
            size='auto'
          ></ReqoreDrawer>
        ) : null}
        {stickyLine === undefined ? null : <PinnedThemeListener onTheme={setTheme} />}
        <StyledReqoreControlGroup
          as='div'
          {...rest}
          vertical={vertical}
          $responsive={!!responsive}
          style={{
            ...rest.style,
            // Folded to its "⋯" alone, the group is at least that button's width: there is nothing
            // left to fold, and a group squeezed narrower cut the button off (a page head on a phone).
            ...(foldedAway ? FOLDED_AWAY_STYLE : {}),
          }}
          size={size}
          gapSize={gapSize}
          ref={setRefs}
          rounded={rounded}
          fluid={fluid}
          fixed={fixed}
          fill={fill}
          wrap={wrap}
          stack={isStack}
          verticalAlign={verticalAlign}
          horizontalAlign={horizontalAlign}
          $stickyTop={stickyLine === undefined ? undefined : stickyLine - stickyPlace.inset}
          $surface={stickyLine === undefined ? undefined : stickyPlace.surface}
          className={`${className || ''} reqore-control-group${wrap ? ' reqore-control-group-wrapped' : ''}`}
        >
          {/* the group's text sizes reach everything inside it, not only its direct children */}
          <ReqoreTypeScaleScope typeScale={customTheme?.typeScale}>
            <ReqoreControlGroupContext.Provider value={groupContext}>
              {clone(_children)}
            </ReqoreControlGroupContext.Provider>
          </ReqoreTypeScaleScope>
        </StyledReqoreControlGroup>
      </>
    );
  })
);

export default ReqoreControlGroup;
