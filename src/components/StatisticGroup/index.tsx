import {
  Children,
  CSSProperties,
  forwardRef,
  isValidElement,
  memo,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { css } from 'styled-components';
import { PADDING_FROM_SIZE, TSizes } from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import { getPanelHairlineColor } from '../../helpers/colors';
import { getLayoutScale } from '../../helpers/layout';
import { getTextMeasuringContext } from '../../helpers/measureText';
import { sidewaysFadeMask } from '../../helpers/sidewaysFade';
import {
  fitStripFigureSize,
  IStatisticStripMeasure,
  leastStripFigureSize,
  measureStatisticFigure,
  statisticFigureHeight,
  statisticFigureRoom,
  statisticTileFloor,
} from '../../helpers/statisticStrip';
import styled from '../../helpers/styled';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { NARROW_CONTAINER_BREAKPOINT_PX, useNarrowContainer } from '../../hooks/useNarrowContainer';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IWithReqoreCustomTheme,
  IWithReqoreSize,
  IWithReqoreSkeleton,
} from '../../types/global';
import ReqoreStatistic, { IReqoreStatisticProps, STATISTIC_FIGURE_CAP_VAR } from '../Statistic';

/** The most figures a group shows: a sixth belongs in the detail. */
export const STATISTIC_GROUP_MAX = 5;

export interface IReqoreStatisticGroupItem extends IReqoreStatisticProps {
  /**
   * The figure is a filter that is on: a line in the info colour under it (blue says "a filter is
   * on"). Give the statistic its own `onClick` and `aria-pressed` to make it one.
   */
  active?: boolean;
  /**
   * This figure's width in a strip that scrolls, in px: it neither grows with the strip nor
   * shrinks. Never narrower than its label's widest word and its figure at the strip's least size.
   */
  width?: number;
  /**
   * The least this figure is wide in a strip that scrolls, in px: it shares the row equally with
   * the others while the row has room, and keeps this much before the strip scrolls. Its label's
   * widest word and its figure at the strip's least size are a floor either way.
   */
  minWidth?: number;
}

export interface IReqoreStatisticGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    IWithReqoreCustomTheme,
    IWithReqoreSize,
    IWithReqoreSkeleton {
  /**
   * The figures, drawn as quiet statistics: transparent, flat, left-aligned, the label under the
   * figure. Each item's own props win over those. `children` may be given instead, each child one
   * figure, drawn as given.
   */
  items?: IReqoreStatisticGroupItem[];
  children?: ReactNode;
  /**
   * The figures are still coming: every item is drawn as a statistic's `skeleton` (its label kept,
   * a bar where its figure will be), unless it says otherwise, and the strip is `aria-busy`.
   * `children` are drawn as given.
   */
  skeleton?: boolean;
  /**
   * The hairlines: `true` draws one between the figures and one above and below the group;
   * `'between'` only those between the figures (and between folded rows), for a strip inside a
   * card whose own title divider and edge are its top and bottom lines (two lines 6px apart read
   * double); `false` none, with the same room between the figures.
   *
   * @default true
   */
  dividers?: boolean | 'between';
  /**
   * How the group lays out its figures:
   * - `'scroll'` (default): always one row; the figures share it while each can be at least
   *   `minItemWidth` wide, and past that the row scrolls sideways. A strip never breaks into two
   *   rows on a small screen, and on a wide one nothing scrolls;
   * - `'wrap'`: one row while the group is wider than `narrowBelow`, two figures to a row at or
   *   below it. Kept for a host that has asked for it.
   *
   * @default 'scroll'
   */
  narrowLayout?: 'wrap' | 'scroll';
  /** The group's width, in px, at or below which it is narrow. @default 480 */
  narrowBelow?: number;
  /**
   * The room around each figure, from this size rather than `size`: a strip of normal figures
   * with the room of a big one, or a dense strip of big figures. Defaults to `size`.
   */
  paddingSize?: TSizes;
  /**
   * The least a figure is wide before a `'scroll'` group scrolls, in px: the figures share the row
   * from here. A figure is never narrower than its label's widest word, nor than its figure at the
   * strip's least size, which the group measures, nor than its item's own `minWidth`; an item's own
   * `width` stands in for this.
   *
   * @default 96
   */
  minItemWidth?: number;
  /**
   * The most figures drawn. A group shows at most five; one given more draws the
   * first five and says so in the console. Raise it only where every figure passes the test
   * "does this number change what I do next?".
   *
   * @default 5
   */
  max?: number;
}

export interface IReqoreStatisticGroupStyle {
  theme: IReqoreTheme;
  $dividers: boolean | 'between';
  $layout: 'row' | 'wrap' | 'scroll';
  $pad: number;
  $minItemWidth: number;
  /** A scrolling strip cuts a figure at its start (it has been scrolled) or at its end. */
  $cut?: ICutEdges;
}

/** The edges of a strip that scrolls sideways that cut a figure: where there is more to scroll to. */
interface ICutEdges {
  start: boolean;
  end: boolean;
}

const NO_CUT: ICutEdges = { start: false, end: false };

/** How far a cut edge fades out, in px. */
export const STATISTIC_GROUP_CUT_FADE_PX = 32;

/**
 * A strip's cut edges fade out (a mask, so whatever the strip sits on shows through): a figure cut by the
 * edge reads as one the strip scrolls to, not as the last. The fade at an end goes once the strip is
 * scrolled to it.
 */
const cutEdgeMask = ({ start, end }: ICutEdges) =>
  sidewaysFadeMask(start, end, STATISTIC_GROUP_CUT_FADE_PX);

/**
 * Which edges of a strip that scrolls sideways cut a figure, measured when it scrolls and when it resizes,
 * once a frame and set only when it changes, so it settles.
 */
const useCutEdges = (
  element: { current?: HTMLElement | null },
  scrolls: boolean,
  figures: number
) => {
  const [edges, setEdges] = useState<ICutEdges>(NO_CUT);

  useEffect(() => {
    const strip = element.current;
    if (!scrolls || !strip) {
      setEdges(NO_CUT);
      return undefined;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rest = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
      const start = strip.scrollLeft > 1;
      const end = rest > 1;
      setEdges((current) =>
        current.start === start && current.end === end ? current : { start, end }
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    strip.addEventListener('scroll', schedule, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
    observer?.observe(strip);
    return () => {
      strip.removeEventListener('scroll', schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [element, scrolls, figures]);

  return edges;
};

const tilesOf = (strip: HTMLElement) =>
  Array.from(strip.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.classList.contains('reqore-statistic-group-item')
  );

const sameNumber = (a?: number, b?: number) =>
  a === b || (a !== undefined && b !== undefined && Math.abs(a - b) < 0.01);

const sameMeasure = (a?: IStatisticStripMeasure, b?: IStatisticStripMeasure) =>
  a === b ||
  (!!a &&
    !!b &&
    sameNumber(a.natural, b.natural) &&
    sameNumber(a.perPx, b.perPx) &&
    sameNumber(a.fixed, b.fixed) &&
    sameNumber(a.labelWord, b.labelWord) &&
    sameNumber(a.around, b.around));

const sameList = <T,>(a: T[], b: T[], same: (x: T, y: T) => boolean) =>
  a.length === b.length && a.every((item, index) => same(item, b[index]));

/**
 * What a strip's figures need and the room they have: each tile's floor (its label's words whole,
 * its figure whole at the least size) and the one size the strip draws its figures at
 * (`STATISTIC_FIGURE_CAP_VAR`), the largest at which every figure fits its tile.
 *
 * It settles: the floors come from the fonts alone, measured when the figures change or a font
 * loads, and a tile's width from the strip's width and the floors, never from the size its figure
 * is drawn at. The room is read when a statistic resizes, a frame later, and set only when it
 * changes.
 */
const useStripFit = (element: { current?: HTMLElement | null }, figures: unknown) => {
  const [measures, setMeasures] = useState<(IStatisticStripMeasure | undefined)[]>([]);
  const [rooms, setRooms] = useState<(number | undefined)[]>([]);

  useLayoutEffect(() => {
    const strip = element.current;
    const context = getTextMeasuringContext();

    if (!strip || !context) {
      return undefined;
    }

    let live = true;
    const measure = () => {
      if (!live) {
        return;
      }

      const scale = getLayoutScale(strip);
      const tiles = tilesOf(strip);
      const next = tiles.map((tile) => measureStatisticFigure(tile, context, scale));
      const room = tiles.map((tile) => {
        const statistic = tile.querySelector<HTMLElement>('.reqore-statistic');

        return statistic ? statisticFigureRoom(statistic, scale) : undefined;
      });

      setMeasures((current) => (sameList(current, next, sameMeasure) ? current : next));
      setRooms((current) => (sameList(current, room, sameNumber) ? current : room));
    };
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;

    measure();
    fonts?.ready?.then(measure);
    fonts?.addEventListener?.('loadingdone', measure);

    return () => {
      live = false;
      fonts?.removeEventListener?.('loadingdone', measure);
    };
  }, [element, figures]);

  useEffect(() => {
    const strip = element.current;

    if (!strip || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const statistics = tilesOf(strip).map((tile) =>
      tile.querySelector<HTMLElement>('.reqore-statistic')
    );
    const widths = new Map<Element, number>();
    let frame = 0;
    // A frame after the resize: setting the room inside the observer's callback would change the
    // layout it observes in the same frame.
    const publish = () => {
      frame = 0;
      const next = statistics.map((statistic) => (statistic ? widths.get(statistic) : undefined));

      setRooms((current) => (sameList(current, next, sameNumber) ? current : next));
    };
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // The content box, as laid out: what the figure has.
        widths.set(entry.target, entry.contentRect.width);
      }

      if (!frame) {
        frame = requestAnimationFrame(publish);
      }
    });

    statistics.forEach((statistic) => statistic && observer.observe(statistic));

    return () => {
      observer.disconnect();
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [element, figures]);

  const least = useMemo(
    () =>
      leastStripFigureSize(
        measures.filter((measure): measure is IStatisticStripMeasure => !!measure)
      ),
    [measures]
  );
  const floors = useMemo(
    () => measures.map((measure) => (measure ? statisticTileFloor(measure, least) : 0)),
    [measures, least]
  );
  const cap = useMemo(() => fitStripFigureSize(measures, rooms, least), [measures, rooms, least]);
  const [band, setBand] = useState<number>();

  // The value band: every figure's row as tall as the tallest figure, so the labels under them
  // start on one line. Read after the size is applied, from the figures' parts, which the band
  // does not move, so it settles.
  useLayoutEffect(() => {
    const strip = element.current;

    if (!strip) {
      return;
    }

    const scale = getLayoutScale(strip);
    const tallest = Math.max(0, ...tilesOf(strip).map((tile) => statisticFigureHeight(tile, scale)));
    const next = tallest > 0 ? tallest : undefined;

    setBand((current) => (sameNumber(current, next) ? current : next));
  }, [element, figures, measures, cap]);

  return { floors, cap, band };
};

/** The value band's height, a length, set on the strip for its figures' rows. */
const VALUE_BAND_VAR = '--reqore-statistic-group-value-band';

/**
 * A tile in a strip that scrolls, as custom properties: a tile with its own width neither grows nor
 * starts from the group's `minItemWidth`, and every tile is at least its floor.
 */
const ITEM_GROW_VAR = '--reqore-statistic-group-item-grow';
const ITEM_BASIS_VAR = '--reqore-statistic-group-item-basis';
const ITEM_FLOOR_VAR = '--reqore-statistic-group-item-floor';

const hairline = ({ theme, $dividers }: IReqoreStatisticGroupStyle) =>
  $dividers ? getPanelHairlineColor(theme) : 'transparent';

/** The group's own top and bottom lines: only when every hairline is drawn. */
const outerLine = (style: IReqoreStatisticGroupStyle) =>
  style.$dividers === true ? hairline(style) : 'transparent';

export const StyledStatisticGroup = styled.div<IReqoreStatisticGroupStyle>`
  width: 100%;
  min-width: 0;
  box-shadow:
    inset 0 1px 0 ${outerLine},
    inset 0 -1px 0 ${outerLine};

  ${({ $layout, $cut }) => ($layout === 'scroll' && $cut ? cutEdgeMask($cut) : undefined)}

  ${({ $layout, $minItemWidth }) =>
    $layout === 'scroll'
      ? css`
          display: flex;
          overflow-x: auto;
          scrollbar-width: none;

          &::-webkit-scrollbar {
            display: none;
          }

          /* The tiles share the row from minItemWidth (or a tile's own width), each at least its
             floor (min-width below): equal while the row has room, and a tile whose label or
             figure asks for more takes it from the others first. A tile's width is the row's and
             the floors', never its content's (inline-size containment), so fitting its figure to it
             settles. */
          & > .reqore-statistic-group-item {
            flex: var(${ITEM_GROW_VAR}, 1) 0 var(${ITEM_BASIS_VAR}, ${$minItemWidth}px);
            contain: inline-size;
          }
        `
      : $layout === 'wrap'
        ? css`
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          `
        : css`
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: minmax(0, 1fr);
          `}

  /* The value band: every figure's row at least as tall as the tallest, its figure on the band's
     baseline, just over its label (last baseline: at the end of a taller row), so the labels line
     up. Without a band, as before. */
  & .reqore-statistic-value-row {
    min-height: var(${VALUE_BAND_VAR}, auto);
    align-items: last baseline;
  }

  /* Every tile of a row is as tall as the tallest (the row stretches it), and so is its statistic:
     what it holds starts at its top, under the value band, and its footer sits at its bottom, so
     the footers line up. */
  & > .reqore-statistic-group-item > .reqore-statistic {
    flex: 1 1 auto;
    justify-content: flex-start;
  }

  & > .reqore-statistic-group-item {
    display: flex;
    flex-direction: column;
    /* In a strip that scrolls, a tile's floor; in a grid, its cell. */
    min-width: ${({ $layout }) => ($layout === 'scroll' ? `var(${ITEM_FLOOR_VAR}, 0px)` : 0)};
    padding: ${({ $pad }) => `${$pad}px ${$pad * 1.25}px ${$pad * 1.25}px`};
    box-shadow: inset 1px 0 0 ${hairline};
  }

  /* The first figure of a row starts on the group's edge, with no hairline before it: the row of
     a two-column fold, or the only row. */
  ${({ $layout }) =>
    $layout === 'wrap'
      ? css`
          & > .reqore-statistic-group-item:nth-child(odd) {
            padding-left: 0;
            box-shadow: none;
          }

          & > .reqore-statistic-group-item:nth-child(n + 3) {
            box-shadow:
              inset 0 1px 0 ${hairline},
              inset 1px 0 0 ${hairline};
          }

          & > .reqore-statistic-group-item:nth-child(odd):nth-child(n + 3) {
            box-shadow: inset 0 1px 0 ${hairline};
          }
        `
      : css`
          & > .reqore-statistic-group-item:first-child {
            padding-left: 0;
            box-shadow: none;
          }
        `}
`;

const StyledStatisticGroupItem = styled.div<{ theme: IReqoreTheme; $active?: boolean }>`
  position: relative;

  ${({ $active, theme }) =>
    $active &&
    css`
      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2px;
        background-color: ${theme.intents.info};
      }
    `}
`;

/** How a figure in a group is drawn unless it says otherwise: quiet, on the group's surface. */
const ITEM_DEFAULTS: Partial<IReqoreStatisticProps> = {
  transparent: true,
  flat: true,
  padded: false,
  align: 'left',
  labelPosition: 'below',
};

/**
 * A strip of up to five figures with hairlines between them, and above and below: a KPI
 * strip, drawn once here rather than by hand in every app. One row, always: its
 * figures share it while they fit and it scrolls sideways once they do not, measured on its own
 * width, so a strip in a drawer behaves as one on a phone does (`narrowLayout`).
 */
export const ReqoreStatisticGroup = memo(
  forwardRef<HTMLDivElement, IReqoreStatisticGroupProps>(
    (
      {
        items,
        children,
        dividers = true,
        narrowLayout = 'scroll',
        narrowBelow = NARROW_CONTAINER_BREAKPOINT_PX,
        minItemWidth = 96,
        max = STATISTIC_GROUP_MAX,
        size = 'normal',
        paddingSize,
        skeleton,
        customTheme,
        inheritCustomTheme,
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const [containerRef, isNarrow] = useNarrowContainer<HTMLDivElement>(narrowBelow);
      const { setRef, targetRef } = useCombinedRefs<HTMLDivElement>(ref, containerRef);

      const figures = useMemo(() => {
        const all: {
          key: string | number;
          node: ReactNode;
          active?: boolean;
          width?: number;
          minWidth?: number;
        }[] = items
          ? items.map(({ active, width, minWidth, ...item }, index) => ({
              key: item.id ?? item.label ?? index,
              active,
              width,
              minWidth,
              node: (
                <ReqoreStatistic size={size} {...ITEM_DEFAULTS} skeleton={skeleton} {...item} />
              ),
            }))
          : Children.toArray(children)
              .filter((child) => isValidElement(child) || (child !== null && child !== undefined))
              .map((child, index) => ({
                key: isValidElement(child) && child.key !== null ? child.key : index,
                node: child,
              }));

        if (all.length > max && process.env.NODE_ENV !== 'production') {
          // eslint-disable-next-line no-console
          console.warn(
            `ReqoreStatisticGroup: ${all.length} figures given, ${max} drawn. A strip shows at ` +
              'most five figures; the rest belong in the detail.'
          );
        }

        return all.slice(0, max);
      }, [items, children, max, size, skeleton]);

      // One row that scrolls only when its figures do not fit, at every width; or the opt-in fold.
      const layout = narrowLayout === 'scroll' ? 'scroll' : isNarrow ? 'wrap' : 'row';
      const cut = useCutEdges(targetRef, layout === 'scroll', figures.length);
      const { floors, cap, band } = useStripFit(targetRef, figures);
      const { style } = rest;
      const stripStyle = useMemo(
        () =>
          cap || band
            ? ({
                ...style,
                [STATISTIC_FIGURE_CAP_VAR]: cap ? `${cap}px` : undefined,
                [VALUE_BAND_VAR]: band ? `${band}px` : undefined,
              } as CSSProperties)
            : style,
        [style, cap, band]
      );
      const tileStyles = useMemo(
        () =>
          figures.map(({ width, minWidth }, index) => {
            const floor = floors[index] ?? 0;

            return {
              [ITEM_GROW_VAR]: width === undefined ? undefined : 0,
              [ITEM_BASIS_VAR]: width === undefined ? undefined : `${width}px`,
              [ITEM_FLOOR_VAR]: `${Math.max(minWidth ?? 0, floor)}px`,
            } as CSSProperties;
          }),
        [figures, floors]
      );

      return (
        <StyledStatisticGroup
          {...rest}
          aria-busy={skeleton ? true : rest['aria-busy']}
          style={stripStyle}
          ref={setRef}
          theme={theme}
          className={`${className || ''} reqore-statistic-group`.trim()}
          data-narrow={isNarrow ? 'true' : 'false'}
          data-cut-start={cut.start ? 'true' : undefined}
          data-cut-end={cut.end ? 'true' : undefined}
          $cut={cut}
          $dividers={dividers}
          $layout={layout}
          $pad={PADDING_FROM_SIZE[(paddingSize ?? size) as TSizes] ?? PADDING_FROM_SIZE.normal}
          $minItemWidth={minItemWidth}
        >
          {/* The figures take the group's theme: a custom one reaches them as it reaches the
              hairlines. */}
          <ReqoreThemeProvider theme={theme} customTheme={customTheme}>
            {figures.map(({ key, node, active }, index) => (
              <StyledStatisticGroupItem
                key={key}
                style={tileStyles[index]}
                theme={theme}
                $active={active}
                className='reqore-statistic-group-item'
                data-active={active ? 'true' : undefined}
              >
                {node}
              </StyledStatisticGroupItem>
            ))}
          </ReqoreThemeProvider>
        </StyledStatisticGroup>
      );
    }
  )
);

ReqoreStatisticGroup.displayName = 'ReqoreStatisticGroup';

