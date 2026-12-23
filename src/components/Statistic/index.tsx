import { getContrast, mix, rgba } from 'polished';
import { forwardRef, memo, useCallback, useMemo, useRef } from 'react';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import {
  GAP_FROM_SIZE,
  HEADER_SIZE_TO_NUMBER,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  resolveRadius,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getFocusRingColor,
  getPanelBackgroundColor,
  getPanelHairlineColor,
  getReadableAccentColor,
  getReadableColorOnFill,
  getSecondaryTextEffect,
} from '../../helpers/colors';
import {
  alignToFlexAlign,
  getOneHigherSize,
  getOneLessSize,
  resolvePadding,
  TReqorePadded,
} from '../../helpers/utils';
import { pressOnEnterOrSpace } from '../../helpers/press';
import { getHeadingSize } from '../../helpers/typeScale';
import { IReqoreCountUpOptions, useCountUp } from '../../hooks/useCountUp';
import { useReqoreTheme } from '../../hooks/useTheme';
import { DisabledElement, InactiveIconScale, RaisedElement, ScaleIconOnHover } from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreSize,
  IWithReqoreSkeleton,
  IWithReqoreTooltip,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import ReqoreControlGroup from '../ControlGroup';
import { IReqoreEffect, patchPrimaryGradient, StyledEffect, TReqoreEffectColor } from '../Effect';
import { ReqoreHeading, StyledHeader } from '../Header';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { StyledSkeleton } from '../Skeleton';
import { ReqoreSpan } from '../Span';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export type TReqoreStatisticTrendDirection = 'up' | 'down' | 'neutral';

export interface IReqoreStatisticTrend {
  /** Direction of the trend */
  direction: TReqoreStatisticTrendDirection;
  /** Optional text to display next to the trend arrow (e.g., "+12%") */
  value?: string | number;
  /** Override the automatic intent color for the trend */
  intent?: TReqoreIntent;
  /** Override the default arrow icon */
  icon?: IReqoreIconName;
}

/**
 * The element a statistic's value is written in (`valueAs`): a heading level, or a plain
 * element for a figure that is content rather than the title of a section.
 */
export type TReqoreStatisticValueElement =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'div'
  | 'span';

/** How a statistic counts up to its value (`countUp`). */
export type IReqoreStatisticCountUp = IReqoreCountUpOptions;

const HEADING_ELEMENTS: TReqoreStatisticValueElement[] = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

/**
 * The most a statistic's figure is drawn at, as a length (`ReqoreStatisticGroup` sets it to fit
 * its figures to their tiles). The prefix, the number and the suffix shrink to it together; a part
 * given a size of its own (`textSize` in its effect) keeps it, and a figure never grows past the
 * size `size` gives it.
 */
export const STATISTIC_FIGURE_CAP_VAR = '--reqore-statistic-figure-cap';

export interface IReqoreStatisticProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    IReqoreDisabled,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreFluid,
    IWithReqoreFlat,
    IWithReqoreSize,
    IWithReqoreSkeleton,
    IWithReqoreTooltip {
  /** The primary value to display */
  value: string | number;
  /** Optional label displayed above the value (or below it — see `labelPosition`) */
  label?: string;
  /**
   * Where the label sits. `'above'` (the default) is the eyebrow-over-figure tile Reqore has
   * always drawn. `'below'` leads with the figure and puts the label under it, then the
   * description — the dashboard-strip reading order, where the number is what the eye lands on
   * and the label names it.
   */
  labelPosition?: 'above' | 'below';
  /** Optional icon */
  icon?: IReqoreIconName;
  /** Optional color for the icon */
  iconColor?: TReqoreEffectColor;
  /** Additional icon props */
  iconProps?: Omit<IReqoreIconProps, 'icon' | 'size' | 'color'>;
  /** Text prepended to the value (e.g., "$") */
  prefix?: string;
  /** Text appended to the value (e.g., "%") */
  suffix?: string;
  /**
   * Effect applied to the prefix, over its defaults (`{ opacity: 0.6 }`): a unit drawn a step
   * smaller than the figure (`textSize`), in another face, or at full strength.
   */
  prefixEffect?: IReqoreEffect;
  /** Effect applied to the suffix, over its defaults (`{ opacity: 0.6 }`). See `prefixEffect`. */
  suffixEffect?: IReqoreEffect;
  /** Trend indicator configuration */
  trend?: IReqoreStatisticTrend;
  /** Effect applied to the value text */
  valueEffect?: IReqoreEffect;
  /**
   * The px the figure is drawn at with room, in place of the size `size` gives it: a figure a host
   * wants larger (or smaller) than its size's heading. The prefix and the suffix follow it, a part
   * given a size of its own (`textSize` in its effect) keeps it, and a strip that fits its figures
   * to their tiles (`ReqoreStatisticGroup`) still shrinks it to fit, as it does any other figure.
   */
  figureSize?: number;
  /**
   * The element the value is written in.
   *
   * Unset (the default), the prefix, the value and the suffix are each a heading (`h1` – `h4`,
   * picked by `size`), so every tile puts one to three headings into the page's outline — a
   * row of KPI tiles reads to a screen reader as a list of section titles.
   *
   * Set it and the whole value — prefix, number and suffix — is ONE element of that kind,
   * drawn exactly as before (the same size, from `size`, and the same weight): a heading level
   * of your choice for a figure that does title a section, or `'p'` / `'div'` / `'span'` for
   * a figure that is content.
   */
  valueAs?: TReqoreStatisticValueElement;
  /**
   * Count the value up once the tile is on screen.
   *
   * The count starts when `threshold` (default `0.35`) of the value is in view and plays once,
   * from `from` (default `0`) over `duration` ms (default `1000`), easing out; until it starts
   * the tile shows `from`. Each frame keeps the value's own format — its decimals, its thousands
   * separator and the text around the number (`'$1.2M'`, `'99.8%'`, `'1,234'`), or `format`
   * writes every frame. The last frame is the value exactly as given.
   *
   * Under `prefers-reduced-motion`, and for a value that is not one number (`'2–4'`, `'24/7'`,
   * `'N/A'`), the value shows at once. While it counts, the moving number is hidden from
   * assistive technology and the value itself is read instead.
   */
  countUp?: boolean | IReqoreStatisticCountUp;
  /** Effect applied to the label text */
  labelEffect?: IReqoreEffect;
  /**
   * A line under the value — what the number is measured against, or where it came from
   * ("+5.9% vs the day before", "Last 24 hours"). Smaller and quieter than the value; a string,
   * a number or any node. Rendered in `.reqore-statistic-description`.
   */
  description?: React.ReactNode;
  /** Effect applied to the description, over its defaults (`{ opacity: 0.6 }`). */
  descriptionEffect?: IReqoreEffect;
  /**
   * What sits at the statistic's bottom edge, under everything else: a sparkline, a gauge, a bar.
   * As wide as the statistic, and at its bottom however tall the statistic is, so the footers of
   * a row of statistics of one height (`ReqoreStatisticGroup`) line up. Rendered in
   * `.reqore-statistic-footer`.
   */
  footer?: React.ReactNode;
  /**
   * The figure is still coming: its label, icon and footer are drawn, and its figure, trend and
   * description are pulsing bars where they will be, each the height of the line it holds, so
   * nothing moves when they arrive. The statistic is `aria-busy`, and a figure that counts up
   * starts counting when it arrives.
   */
  skeleton?: boolean;
  /** Effect applied to the card background (supports gradients) */
  effect?: IReqoreEffect;
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
  /** Rounded border corners */
  rounded?: boolean;
  /**
   * Override the size used to derive the tile's border-radius. Defaults to `size`.
   * Lets you decouple corner roundness from the text/padding scale.
   */
  radiusSize?: TSizes;
  /** Transparent background */
  transparent?: boolean;
  /** Background opacity */
  opacity?: number;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow.
   * Best paired with `flat={true}` (no border) and `rounded` so the surface
   * reads as a tactile card; the highlight is suppressed when `flat={false}`.
   */
  raised?: boolean;
  /**
   * Controls which axes receive the tile's outer padding (only applies when
   * the tile has a background — i.e. when `effect`/`rounded`/`flat`/
   * `transparent`/`opacity` is set or `raised` is true).
   * - `true` (default): padding on both axes
   * - `false`: no padding
   * - `'horizontal'`: only left/right padding
   * - `'vertical'`: only top/bottom padding
   */
  padded?: TReqorePadded;
  /**
   * Size of the tile's outer padding. Defaults to `size`. Use this to scale
   * the padding independently from the tile's text/icon scale.
   */
  paddingSize?: TSizes;
}

interface IStyledStatisticWrapper {
  theme: IReqoreTheme;
  size: TSizes;
  $fluid?: boolean;
  disabled?: boolean;
  $hasBackground?: boolean;
  $interactive?: boolean;
  $align?: 'flex-start' | 'center' | 'flex-end';
  rounded?: boolean;
  flat?: boolean;
  intent?: string;
  opacity?: number;
  $raised?: boolean;
  $padded: TReqorePadded;
  $paddingSize: TSizes;
  radiusSize?: TSizes;
  /** The figure's size with room, in px: what a strip's cap shrinks it from. */
  $figureSize?: number;
}

/**
 * The trend's arrow in the line of its words, before the first: it wraps and aligns with them, where an arrow
 * beside them stood alone at the left of a centred or right-aligned trend. It takes no height of its own, so
 * the line is as tall as its words, and it is centred on the line (a third of the text's size over the baseline).
 */
const StyledTrendArrow = styled.span<{ $size: number }>`
  display: inline-block;
  position: relative;
  width: ${({ $size }) => $size}px;
  height: 0;
  margin-right: ${GAP_FROM_SIZE.micro}px;
  vertical-align: 0.35em;

  & > * {
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-50%);
  }
`;

/** The least opacity from `least` up at which words on the tile's fill still read (4.5:1), or 1. */
const getQuietOpacity = (theme: IReqoreTheme, least: number): number => {
  const fill = getPanelBackgroundColor(theme);
  const words = getReadableColorOnFill(theme, true);

  for (let opacity = least; opacity < 1; opacity += 0.05) {
    if (getContrast(mix(opacity, words, fill), fill) >= 4.5) {
      return Math.round(opacity * 100) / 100;
    }
  }

  return 1;
};

const TREND_ICONS: Record<TReqoreStatisticTrendDirection, IReqoreIconName> = {
  up: 'ArrowUpSLine',
  down: 'ArrowDownSLine',
  neutral: 'SubtractLine',
};

const TREND_DEFAULT_INTENTS: Record<TReqoreStatisticTrendDirection, TReqoreIntent> = {
  up: 'success',
  down: 'danger',
  neutral: 'muted',
};

const StyledStatisticWrapper = styled(StyledEffect)<IStyledStatisticWrapper>`
  /* ---- Layout --------------------------------------------------------
     The Statistic is rendered as a real div (see the as=div on the JSX)
     rather than the default StyledEffect span. A span containing block
     children (the value row and the trend group are both divs) is the
     wrong content model and produced a box that did not establish a
     proper containment context, so overflow + min-width did not hold
     the inner text inside the tile. With a div root the wrapper can be
     a proper flex column container. */
  display: flex;
  flex-direction: column;
  align-items: ${({ $align }) =>
    $align === 'center'
      ? 'center'
      : $align === 'flex-end'
      ? 'flex-end'
      : 'flex-start'};
  justify-content: ${({ $align }) => $align};
  width: ${({ $fluid }) => ($fluid ? '100%' : undefined)};
  /* ---- Overflow safety ----------------------------------------------
     Statistic tiles are commonly laid out inside flex or grid parents
     (KPI strips, dashboards). Without bounding the tile intrinsic
     width to its column, the widest unbreakable token in the value,
     trend or label can push past the column edge and bleed into the
     neighbouring tile. min-width 0 lets a flex or grid row narrow the
     tile to its share - without it a tile is never narrower than the
     longest word of its label, and four tiles in a 320px row reached
     past it - max-width 100% caps the box at the column it lives in,
     and overflow clip clips any child that refuses to honour the cap.
     A tile with room keeps its label's words whole: they break only
     where one alone is wider than the tile (the label rule below). */
  min-width: 0;
  max-width: 100%;
  overflow: clip;
  & .reqore-statistic-content,
  & .reqore-statistic-label,
  & .reqore-statistic-value-row,
  & .reqore-statistic-trend {
    max-width: 100%;
    min-width: 0;
  }
  /* The trend slot is a ReqoreControlGroup which defaults to
     "flex: 0 0 auto" (ControlGroup/index.tsx). That kills flex-shrink
     so the group keeps its intrinsic content width and would push the
     tile past its grid track when the trend copy is long. Forcing the
     group to shrink lets the text-leaf wrap rules below take effect. */
  & .reqore-statistic-trend {
    flex: 0 1 auto;
    flex-wrap: wrap;
    /* as tall as its arrow, which takes no height in its line of words */
    min-height: ${({ size }) => ICON_FROM_SIZE[getOneLessSize(size)]}px;
  }
  /* Wrap rather than ellipsis — KPI tiles benefit from the operator
     seeing the whole sub-line rather than a clipped fragment. A label
     is words: it wraps between them, and a word breaks only when it
     alone is wider than the tile (break-word; anywhere, or
     word-break: break-all, broke words that had room - "DEPEND / ENCI /
     ES" on a 120px tile). */
  /* A description is words as a label is, and wraps the same way. */
  & .reqore-statistic-label,
  & .reqore-statistic-description {
    white-space: normal;
    overflow-wrap: break-word;
    word-break: normal;
    max-width: 100%;
  }
  /* Words that wrap are aligned as their tile is (centred by default): a box is centred by
     align-items, but its lines were left-aligned inside it, so a broken label, description or
     trend sat to the left of its value and of the tiles beside it whose words fit on one line. */
  & .reqore-statistic-label,
  & .reqore-statistic-description,
  & .reqore-statistic-trend > span {
    text-align: ${({ $align }) =>
      $align === 'center' ? 'center' : $align === 'flex-end' ? 'right' : 'left'};
  }
  /* The figure is one line, its prefix and its suffix with it: a figure broken across two lines
     ("1,402,3 / 31") reads as two numbers, and a unit alone on a line belongs to nothing. A tile too
     narrow for its figure cuts the number with an ellipsis, as a last resort; a group fits its
     figures to their tiles first. The prefix and the suffix are never cut. */
  & .reqore-statistic-value,
  & .reqore-statistic-prefix,
  & .reqore-statistic-suffix {
    white-space: nowrap;
    overflow-wrap: normal;
    word-break: normal;
    max-width: 100%;
  }
  /* Clipped, not hidden: a box that scrolls takes its baseline from its bottom edge, and the number
     stood above its prefix and its suffix. The two pixels of margin keep the ink a digit draws past
     its advance (a pixel and a fraction), which a clip at the edge cut off; the ellipsis of a cut
     number moves out with it, two pixels short of the unit. */
  & .reqore-statistic-value {
    min-width: 0;
    overflow: clip;
    overflow-clip-margin: 2px;
    text-overflow: ellipsis;
  }
  & .reqore-statistic-prefix,
  & .reqore-statistic-suffix {
    flex: 0 0 auto;
  }
  /* The parts drawn at the figure's size, capped by a strip that fits its figures to their tiles
     (STATISTIC_FIGURE_CAP_VAR); without a cap this is the size they always had. */
  ${({ $figureSize }) =>
    $figureSize
      ? css`
          & .reqore-statistic-figure-text {
            font-size: min(var(${STATISTIC_FIGURE_CAP_VAR}, ${$figureSize}px), ${$figureSize}px);
          }
        `
      : undefined}
  /* The footer at the bottom, as wide as the statistic: the room above it is the margin's. */
  & .reqore-statistic-footer {
    align-self: stretch;
    margin-top: auto;
    padding-top: ${({ size }) => PADDING_FROM_SIZE[size] ?? PADDING_FROM_SIZE.normal}px;
    min-width: 0;
  }
  & .reqore-statistic-trend > span {
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: break-word;
    min-width: 0;
    max-width: 100%;
  }

  ${({
    $hasBackground,
    theme,
    size,
    rounded,
    radiusSize,
    flat,
    intent,
    opacity = 1,
    $padded,
    $paddingSize,
  }) =>
    $hasBackground &&
    css`
      background-color: ${rgba(getPanelBackgroundColor(theme), opacity)};
      border-radius: ${rounded ? resolveRadius(size, radiusSize) : 0}px;
      border: ${flat
        ? undefined
        : `1px solid ${
            intent ? changeLightness(theme.intents[intent], 0.08) : getPanelHairlineColor(theme)
          }`};
      color: ${getReadableColorOnFill(theme, true, opacity > 0)};
      padding: ${resolvePadding({
        padded: $padded,
        paddingSize: $paddingSize,
        verticalMultiplier: 3,
        horizontalMultiplier: 5,
        cornerInset: rounded ? Math.max(0, resolveRadius(size, radiusSize) - (flat ? 0 : 1)) : 0,
      })};
    `}

  ${({ $raised, $hasBackground, flat }) =>
    $raised && $hasBackground && flat !== false && RaisedElement}

  ${({ $interactive, disabled, theme }) =>
    $interactive && !disabled
      ? css`
          ${InactiveIconScale};
          ${ScaleIconOnHover};
          cursor: pointer;
          transition: all 0.2s ease-out;

          &:active {
            transform: scale(0.98);
          }

          /* Where keyboard focus is, in the ring every control draws, inside the edge: a tile sits
             flush in a clipping box often (a strip that scrolls sideways). */
          &:focus-visible {
            outline: 2px solid ${getFocusRingColor(theme)};
            outline-offset: -2px;
            transition: none;
          }
        `
      : undefined}

  ${({ disabled }) =>
    disabled &&
    css`
      ${DisabledElement};
    `}
`;

const StyledStatisticValueRow = styled.div<{ $element?: TReqoreStatisticValueElement }>`
  display: flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: nowrap;

  /* valueAs: the row is the one element the value is written in. A heading or a paragraph
     brings the browser's margins, which the value never had; and the weight the headings
     used to bring is the row's to give where it is not a heading. */
  ${({ $element }) =>
    $element &&
    css`
      margin: 0;
      padding: 0;
      font-size: inherit;
      ${!HEADING_ELEMENTS.includes($element) &&
      css`
        font-weight: bold;
      `}
    `}
`;

/** The value itself while it counts: there for screen readers, not on screen. */
/**
 * A bar where a line of a statistic will be: inline, on the line's baseline, so the line keeps the
 * height its text will have.
 */
const StyledStatisticSkeleton = styled(StyledSkeleton)`
  display: inline-block;
  max-width: 100%;
  vertical-align: baseline;

  /* Where an icon will be: the icon's box, so the line keeps its height, painted the size of the
     glyph inside it rather than of the box. */
  &.reqore-statistic-skeleton-icon {
    flex: 0 0 auto;
    transform: scale(0.6);
  }
`;

const StyledStatisticValueFinal = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const PREFIX_SUFFIX_EFFECT: IReqoreEffect = { opacity: 0.6 };

interface IStatisticValuePartProps {
  as?: TReqoreStatisticValueElement;
  size: TSizes;
  theme: IReqoreTheme;
  className: string;
  effect?: IReqoreEffect;
  children: React.ReactNode;
}

/**
 * The prefix, the value or the suffix. Without `valueAs` each is its own heading, as it always
 * was. With it the row is the element and each part is a span inside it, styled exactly as the
 * heading was (the same size and the same component), so nothing moves.
 */
const StatisticValuePart = memo(
  ({ as, size, theme, className, effect, children }: IStatisticValuePartProps) =>
    as ? (
      <StyledHeader
        as='span'
        _size={HEADER_SIZE_TO_NUMBER[size]}
        theme={theme}
        effect={effect}
        className={className}
      >
        {children}
      </StyledHeader>
    ) : (
      <ReqoreHeading size={size} className={className} effect={effect}>
        {children}
      </ReqoreHeading>
    )
);

const ReqoreStatistic = memo(
  forwardRef<HTMLDivElement, IReqoreStatisticProps>(
    (
      {
        value,
        label,
        labelPosition = 'above',
        icon,
        iconColor,
        iconProps,
        prefix,
        suffix,
        prefixEffect,
        suffixEffect,
        trend,
        valueEffect,
        figureSize: ownFigureSize,
        valueAs,
        countUp,
        labelEffect,
        description,
        descriptionEffect,
        footer,
        skeleton,
        effect,
        align = 'center',
        size = 'normal',
        customTheme,
        inheritCustomTheme,
        intent,
        fluid,
        flat,
        disabled,
        tooltip,
        rounded,
        radiusSize,
        transparent,
        opacity,
        raised,
        padded = true,
        paddingSize,
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
      // What a ReqoreHeading resolves for itself: the value's text never takes the intent.
      const valueTheme = useReqoreTheme('main');
      const valueRowRef = useRef<HTMLDivElement>(null);
      // A figure still coming counts up when it arrives, not under its bar.
      const { display, final, counting } = useCountUp(
        value,
        skeleton ? false : countUp,
        valueRowRef
      );

      const secondarySize = useMemo(() => getOneLessSize(size), [size]);
      // A bar where a line will be, in the line's own font size (`em`), for a statistic still
      // coming (`skeleton`); a round one, of its own size, where an icon will be.
      const skeletonBar = useCallback(
        (width: string, round?: boolean) => (
          <StyledStatisticSkeleton
            as='span'
            aria-hidden='true'
            className={`reqore-statistic-skeleton${round ? ' reqore-statistic-skeleton-icon' : ''}`}
            $size={size}
            $width={width}
            $height={round ? width : '0.75em'}
            $circle={!!round}
            theme={theme}
          />
        ),
        [size, theme]
      );
      const hasBackground = useMemo(
        () =>
          !!(effect || rounded || flat !== undefined || transparent || opacity !== undefined || raised),
        [effect, rounded, flat, transparent, opacity, raised]
      );
      /** The tile paints its fill: a see-through one is read on what it sits on. */
      const isFilled = hasBackground && !transparent && opacity !== 0;
      // How faint the quiet words may be on the tile's own fill: an intent's (a pressed tile, a blue
      // one) leaves less room than a dark surface, and a label at 0.7 of white was 2.9:1 on it.
      const quietOpacity = useCallback(
        (least: number) =>
          intent && isFilled ? getQuietOpacity(theme, least) : least,
        [theme, intent, isFilled]
      );
      const labelTextEffect = useMemo(
        (): IReqoreEffect => ({
          ...getSecondaryTextEffect(theme, quietOpacity(0.7)),
          uppercase: theme.uppercaseLabels !== false,
          spaced: theme.uppercaseLabels !== false ? 1 : 0,
          ...labelEffect,
        }),
        [theme, labelEffect, quietOpacity]
      );
      const descriptionTextEffect = useMemo(
        (): IReqoreEffect => ({
          ...getSecondaryTextEffect(theme, quietOpacity(0.6)),
          ...descriptionEffect,
        }),
        [theme, descriptionEffect, quietOpacity]
      );
      const valueSize = useMemo(() => getOneHigherSize(size), [size]);
      // The size the parts are drawn at with room: the statistic's own, or as their headings
      // resolve it.
      const figureSize = useMemo(
        () => ownFigureSize ?? getHeadingSize(valueTheme, HEADER_SIZE_TO_NUMBER[valueSize]),
        [ownFigureSize, valueTheme, valueSize]
      );
      // A figure still coming holds a bar on a line as tall as the figure will be.
      const skeletonEffect = useMemo(
        (): IReqoreEffect | undefined =>
          valueEffect?.textSize || ownFigureSize
            ? { textSize: valueEffect?.textSize ?? `${ownFigureSize}px` }
            : undefined,
        [valueEffect?.textSize, ownFigureSize]
      );
      // A part with a size of its own keeps it; the others follow the figure's (and its cap).
      const partClass = useCallback(
        (part: string, partEffect?: IReqoreEffect) =>
          partEffect?.textSize ? part : `${part} reqore-statistic-figure-text`,
        []
      );
      const flexAlign = useMemo(() => alignToFlexAlign(align), [align]);

      const interactive = useMemo(
        () => !!(rest.onClick || rest.onDoubleClick || rest.onContextMenu),
        [rest.onClick, rest.onDoubleClick, rest.onContextMenu]
      );
      // A statistic that does something when clicked is a button for the keyboard too: in the tab
      // order, named a button, and pressed by Enter or Space (`pressOnEnterOrSpace`). A disabled
      // one is out of the tab order and ignores the keys.
      const pressable = !!rest.onClick && !disabled;
      const { onKeyDown } = rest;
      const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          if (pressable) {
            pressOnEnterOrSpace(event);
          }
        },
        [onKeyDown, pressable]
      );
      const prefixTextEffect = useMemo(
        (): IReqoreEffect => ({ ...PREFIX_SUFFIX_EFFECT, ...prefixEffect }),
        [prefixEffect]
      );
      const suffixTextEffect = useMemo(
        (): IReqoreEffect => ({ ...PREFIX_SUFFIX_EFFECT, ...suffixEffect }),
        [suffixEffect]
      );

      const trendIntent = useMemo(
        () => (trend ? trend.intent || TREND_DEFAULT_INTENTS[trend.direction] : undefined),
        [trend]
      );

      // Its colour as words: moved until it reads on the tile, where a raw green was under 2:1 on a dark one.
      // One that says nothing changed (`muted`) is secondary text, as the description under it is.
      const trendColor = useMemo(
        () =>
          trendIntent && trendIntent !== 'muted'
            ? getReadableAccentColor(
                theme.intents[trendIntent],
                isFilled ? getPanelBackgroundColor(theme) : valueTheme.main
              )
            : undefined,
        [trendIntent, theme, valueTheme, isFilled]
      );
      const trendTextEffect = useMemo(
        (): IReqoreEffect =>
          trendColor ? { color: trendColor } : getSecondaryTextEffect(theme, quietOpacity(0.6)),
        [trendColor, theme, quietOpacity]
      );

      const trendIcon = useMemo(
        () => (trend ? trend.icon || TREND_ICONS[trend.direction] : undefined),
        [trend]
      );

      const transformedEffect: IReqoreEffect = useMemo(() => {
        if (!effect) return undefined;

        const newEffect: IReqoreEffect = { ...effect };

        if (newEffect.gradient && intent) {
          newEffect.gradient = patchPrimaryGradient(newEffect.gradient, {
            borderColor: theme.intents[intent] as TReqoreEffectColor,
          });
        }

        return newEffect;
      }, [effect, intent, theme]);

      const labelElement = (
        <ReqoreSpan
          size={secondarySize}
          className='reqore-statistic-label'
          effect={labelTextEffect}
        >
          {label}
        </ReqoreSpan>
      );

      return (
        <ReqoreTooltipComponent
          {...rest}
          role={rest.role ?? (rest.onClick ? 'button' : undefined)}
          tabIndex={rest.tabIndex ?? (pressable ? 0 : undefined)}
          aria-disabled={rest.onClick && disabled ? true : rest['aria-disabled']}
          aria-busy={skeleton ? true : rest['aria-busy']}
          onKeyDown={rest.onClick || onKeyDown ? handleKeyDown : undefined}
          // Render as a real block-level `<div>`. The base styled
          // element (`StyledEffect`) is a `<span>`, which is wrong
          // here — Statistic's children are block-level (the value
          // row is a `<div>`, the trend group is a `<div>`), and an
          // inline-flex `<span>` containing block children breaks
          // HTML's content model. Browsers tolerate it but the
          // resulting box doesn't establish containment cleanly,
          // which is why `overflow: hidden` + `min-width: 0` didn't
          // hold their text inside the tile.
          as='div'
          Component={StyledStatisticWrapper}
          tooltip={tooltip}
          ref={ref}
          theme={theme}
          size={size}
          $fluid={fluid}
          disabled={disabled}
          $hasBackground={hasBackground}
          $interactive={interactive}
          $align={flexAlign}
          rounded={rounded}
          radiusSize={radiusSize}
          flat={flat}
          intent={intent}
          opacity={transparent ? 0 : opacity}
          $raised={raised}
          $padded={padded}
          $paddingSize={paddingSize ?? size}
          $figureSize={figureSize}
          effect={transformedEffect}
          className={`${className || ''} reqore-statistic`}
        >
          <ReqoreControlGroup
            vertical
            horizontalAlign={flexAlign}
            className='reqore-statistic-content'
          >
            {icon && (
              <ReqoreIcon
                {...iconProps}
                icon={icon}
                size={size}
                color={iconColor}
                // on the intent's own fill it is the words' colour: in the fill's it could not be seen
                intent={iconColor || isFilled ? undefined : intent}
                className='reqore-statistic-icon'
              />
            )}
            {label && labelPosition !== 'below' ? labelElement : null}
            <StyledStatisticValueRow
              ref={valueRowRef}
              as={valueAs}
              $element={valueAs}
              className='reqore-statistic-value-row'
              data-figure-size={figureSize}
            >
              {skeleton ? (
                // One line of the figure's own size, holding a bar where its text will be.
                <StatisticValuePart
                  as={valueAs}
                  size={valueSize}
                  theme={valueTheme}
                  className='reqore-statistic-value-skeleton'
                  effect={skeletonEffect}
                >
                  {skeletonBar('3.2em')}
                </StatisticValuePart>
              ) : null}
              {!skeleton && prefix && (
                <StatisticValuePart
                  as={valueAs}
                  size={valueSize}
                  theme={valueTheme}
                  className={partClass('reqore-statistic-prefix', prefixTextEffect)}
                  effect={prefixTextEffect}
                >
                  {prefix}
                </StatisticValuePart>
              )}
              {!skeleton && (
                <StatisticValuePart
                  as={valueAs}
                  size={valueSize}
                  theme={valueTheme}
                  className={partClass('reqore-statistic-value', valueEffect)}
                  effect={valueEffect}
                >
                  {counting ? (
                    <>
                      <span aria-hidden='true' className='reqore-statistic-value-count'>
                        {display}
                      </span>
                      <StyledStatisticValueFinal className='reqore-statistic-value-final'>
                        {final}
                      </StyledStatisticValueFinal>
                    </>
                  ) : (
                    display
                  )}
                </StatisticValuePart>
              )}
              {!skeleton && suffix && (
                <StatisticValuePart
                  as={valueAs}
                  size={valueSize}
                  theme={valueTheme}
                  className={partClass('reqore-statistic-suffix', suffixTextEffect)}
                  effect={suffixTextEffect}
                >
                  {suffix}
                </StatisticValuePart>
              )}
            </StyledStatisticValueRow>
            {label && labelPosition === 'below' ? labelElement : null}
            {trend && (
              <ReqoreControlGroup
                gapSize='micro'
                verticalAlign='center'
                className='reqore-statistic-trend'
              >
                {skeleton ? (
                  // The arrow's place and the words', so the line is as tall as it will be.
                  <>
                    {skeletonBar(`${ICON_FROM_SIZE[secondarySize]}px`, true)}
                    <ReqoreSpan size={secondarySize}>{skeletonBar('3em')}</ReqoreSpan>
                  </>
                ) : (
                  <>
                    {trend.value === undefined ? (
                      <ReqoreIcon icon={trendIcon!} size={secondarySize} color={trendColor} />
                    ) : (
                      <ReqoreSpan size={secondarySize} effect={trendTextEffect}>
                        <StyledTrendArrow $size={ICON_FROM_SIZE[secondarySize]}>
                          <ReqoreIcon icon={trendIcon!} size={secondarySize} color={trendColor} />
                        </StyledTrendArrow>
                        {trend.value}
                      </ReqoreSpan>
                    )}
                  </>
                )}
              </ReqoreControlGroup>
            )}
            {description !== undefined && description !== null && description !== '' && (
              <ReqoreSpan
                size={secondarySize}
                className='reqore-statistic-description'
                effect={descriptionTextEffect}
              >
                {skeleton ? skeletonBar('10em') : description}
              </ReqoreSpan>
            )}
          </ReqoreControlGroup>
          {footer !== undefined && footer !== null && footer !== false && (
            <div className='reqore-statistic-footer'>{footer}</div>
          )}
        </ReqoreTooltipComponent>
      );
    }
  )
);

export default ReqoreStatistic;
