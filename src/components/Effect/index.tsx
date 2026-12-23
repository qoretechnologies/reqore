import { rgba } from 'polished';
import { HTMLAttributes } from 'react';
import { css, keyframes } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import { Colors } from '../../constants/colors';
import { getFontFamily, TReqoreFontFamilyShorthand } from '../../constants/fonts';
import { TSizes, WEIGHT_TO_NUMBER } from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  createEffectGradient,
  getColorFromMaybeString,
  getGradientMix,
  getReadableColorFrom,
} from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { isStringSize } from '../../helpers/utils';
import { IWithReqoreMinimal } from '../../types/global';

export type TReqoreEffectColorManipulation = 'darken' | 'lighten';
export type TReqoreEffectColorManipulationMultiplier =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30;
export type TReqoreEffectColorManipulationAlpha =
  | 0
  | 0.1
  | 0.2
  | 0.3
  | 0.4
  | 0.5
  | 0.6
  | 0.7
  | 0.8
  | 0.9
  | 1;
export type TReqoreHexColor = `#${string}`;
export type TReqoreRgbColor = `rgb(${number}, ${number}, ${number})`;
export type TReqoreRgbaColor = `rgba(${number}, ${number}, ${number}, ${string})`;
export type TReqoreMultiTypeColor = TReqoreHexColor | TReqoreRgbColor | TReqoreRgbaColor;
export type TReqoreColor = TReqoreHexColor | 'transparent';
/** The colour a modifier applies to: an intent, the theme's own, or a hex. */
export type TReqoreEffectColorBase = TReqoreIntent | 'main' | TReqoreHexColor;

/**
 * A colour, optionally lightened or darkened.
 *
 * The modifier segments are `${number}`, NOT the enumerated
 * `TReqoreEffectColorManipulationMultiplier` / `...Alpha`. Enumerating them
 * spelled this type as roughly ten thousand members (2 manipulations × 30
 * multipliers × 11 alphas × every intent and the hex pattern), and a union
 * that size is a tax paid by every consumer: under TypeScript 7 an expression
 * that merely MENTIONS a value of it — a conditional between two colours, an
 * object literal checked against `IReqoreEffect` — fails to compile with
 * `TS2590: Expression produces a union type that is too complex to represent`.
 * One app's map had to cast correctly-typed colours to `any` to get past it.
 *
 * The accepted spellings are unchanged. The ranges the manipulations are
 * DESIGNED for stay published as `TReqoreEffectColorManipulationMultiplier`
 * (1-30) and `TReqoreEffectColorManipulationAlpha` (0-1 in tenths) for a
 * consumer that wants to pin them; `changeLightness` treats the multiplier as
 * a step count and clamps the result, so a number outside the range is a
 * degree of the same effect rather than an error.
 */
export type TReqoreEffectColor =
  | (TReqoreColor | TReqoreHexColor | 'main' | TReqoreIntent)
  | `${TReqoreEffectColorBase}:${TReqoreEffectColorManipulation}`
  | `${TReqoreEffectColorBase}:${TReqoreEffectColorManipulation}:${number}`
  | `${TReqoreEffectColorBase}:${TReqoreEffectColorManipulation}:${number}:${number}`;
export type TReqoreEffectColorList = [
  'main' | TReqoreIntent | TReqoreColor,
  TReqoreEffectColorManipulation | undefined,
  TReqoreEffectColorManipulationMultiplier | undefined,
  TReqoreEffectColorManipulationAlpha | undefined
];
export type TReqoreEffectGradientColors = TReqoreEffectColor | TReqoreEffectGradientColorsObject;
export type TReqoreEffectGradientColorsObject = Record<number, TReqoreEffectColor>;
export type TReqoreEffectGradientAnimationTrigger = 'always' | 'hover' | 'active' | 'never';

export interface IReqoreEffectFilters {
  grayscale?: boolean;
  blur?: number;
  /**
   * Blur radius in pixels applied to whatever is rendered behind this element (frosted-glass
   * effect via `backdrop-filter`). Unlike `blur`, this leaves the element's own content sharp.
   * Requires the element to have a translucent background to be visible.
   */
  backgroundBlur?: number;

  sepia?: boolean;
  invert?: boolean;
  opacity?: number;
  brightness?: number;
  contrast?: number;
  saturate?: number;
}

export interface IReqoreEffectGradient {
  type?: 'linear' | 'radial';
  shape?: 'circle' | 'ellipse';
  /**
   * Radial-gradient size hint. Goes between the shape and the position in the
   * generated CSS (e.g. `ellipse 90% 120% at 0% 50%`). Accepts CSS radial
   * sizing keywords (`closest-side`, `farthest-corner`, …) or an explicit
   * `<width> <height>` pair. Only applies when `type === 'radial'`.
   */
  size?: string;
  colors: TReqoreEffectGradientColors;
  direction?: string;
  borderColor?: TReqoreEffectColor;
  /**
   * Paint the gradient on the BORDER only and fill the surface with this colour
   * instead — a gradient ring around a plain surface (an "AI is working" rail,
   * a highlighted card). Only honoured on the first gradient, which is the one
   * that draws the border, and only where there is a border to draw on (not on
   * text, and not when `borderColor` is set). The readable text colour follows
   * the surface; `animate` still flows the ring. The colour may carry an alpha
   * (`'main:darken:1:0.9'`) for a translucent surface.
   */
  surface?: TReqoreEffectColor;
  animate?: TReqoreEffectGradientAnimationTrigger;
  animationSpeed?: 1 | 2 | 3 | 4 | 5;
}

export interface IReqoreEffectGlow {
  /**
   * The spread in px (a non-text glow). Default 2, and `0` means 2 as well: for an exact one,
   * `spread`.
   */
  size?: number;
  /**
   * The exact spread in px (a non-text glow), in place of `size`: `0` for a halo of blur alone, a
   * negative one for a shadow drawn inside the element's edge.
   */
  spread?: number;
  color: TReqoreEffectColor;
  inset?: boolean;
  blur?: number;
  opacity?: number;
  /** Horizontal offset in px (a non-text glow). Default 0: centred. */
  x?: number;
  /** Vertical offset in px (a non-text glow). Default 0: centred. */
  y?: number;
  /**
   * When the glow is drawn: `'always'` (the default), `'hover'` (under a pointer that hovers),
   * `'focus'`, `'active'`, or `'rest'`: while the element is not hovered, so a resting halo gives
   * way to a hover ring; where nothing hovers (a phone), it stays. In a list each glow keeps its
   * own `when`, and one without follows the first glow's.
   */
  when?: TReqoreGlowWhen;
}

export type TReqoreGlowWhen = 'always' | 'rest' | 'hover' | 'focus' | 'active';

export interface IReqoreEffect extends IReqoreEffectFilters {
  /**
   * Background gradient applied to the element. Accepts either a single gradient
   * object or an array of gradient objects — when an array is provided the
   * gradients are stacked as CSS `background-image` layers in the order given
   * (first gradient on top). Border-image / readable-text-color logic and
   * gradient animations are driven by the *first* gradient in the list, so put
   * the gradient that should "lead" first.
   */
  gradient?: IReqoreEffectGradient | IReqoreEffectGradient[];
  noWrap?: boolean;
  /**
   * Tabular figures: every digit takes the same width, so numbers in a column, a counter that
   * ticks, or a row of statistics line up instead of jittering (`font-variant-numeric:
   * tabular-nums`).
   */
  tabularNums?: boolean;
  spaced?: number;

  weight?: number | 'thin' | 'light' | 'normal' | 'bold' | 'thick';
  italic?: boolean;
  underline?: boolean | string;
  lineThrough?: boolean | string;
  color?: TReqoreEffectColor;

  uppercase?: boolean;
  /**
   * Font family for the text. Accepts the `'mono'` / `'system'` shorthands — which
   * resolve to Reqore's own stacks — or any raw CSS font stack.
   *
   * Applied with `!important`, like the other text effects here, because several
   * components declare a `font-family` of their own further down the cascade
   * (`ReqoreTag`, `ReqoreKeyboardShortcut`); without it, whether the effect wins
   * would depend on which styled-component happened to mount last.
   */
  fontFamily?: TReqoreFontFamilyShorthand | string;
  textSize?: TSizes | string;
  /**
   * Unitless line height: the space a line of these words takes, as a multiple of their size (`1.05` sets
   * large type tight). Unset, the words take the line height around them.
   */
  lineHeight?: number;
  textAlign?: 'left' | 'center' | 'right';
  /**
   * How a border is drawn, for any component that draws one.
   *
   * `'dashed'` / `'dotted'` read as "this is a slot, not a thing" — the
   * convention for an *add* affordance, where the control stands in for
   * content that does not exist yet. Living on `effect` rather than on
   * one component's props means every effect-aware surface gets it at
   * once: a button, a panel, a tag, a callout, an entity row.
   *
   * Applied with `!important` for the same reason `borderColor` and
   * `fontFamily` are: components declare their border with the `border`
   * SHORTHAND (`1px solid …`), which resets `border-style`, and that
   * shorthand sits further down the cascade than this block.
   *
   * Sets the style only — it never draws a border that was not there.
   * On a `flat` surface, which has `border: 0`, it is inert rather than
   * wrong.
   */
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  /**
   * A glow around the element — or a list of them, painted together (the first
   * is on top). A list is how a surface gets a two-tone glow: one colour to the
   * left (`x: -14`), another to the right (`x: 14`). The trigger (`when`) is the
   * FIRST glow's; a text glow only paints the first. Because it may be a list,
   * code that reads a glow back must not reach into `effect.glow.color`
   * directly — use `getPrimaryGlow(effect.glow)` / `normalizeGlows(effect.glow)`.
   */
  glow?: IReqoreEffectGlow | IReqoreEffectGlow[];
  frost?:
    | boolean
    | {
        color?: TReqoreEffectColor;
        opacity?: number;
        shadowOpacity?: number;
        blur?: number;
      };
  interactive?: boolean;
}

export interface IReqoreTextEffectProps
  extends HTMLAttributes<HTMLSpanElement>,
    IWithReqoreMinimal {
  children: React.ReactNode;
  effect: IReqoreEffect;
  inline?: boolean;
  as?: React.ElementType;
  theme?: IReqoreTheme;
  active?: boolean;
  isText?: boolean;
  transparent?: boolean;
}

// Animate the gradient
const StyledGradientKeyframes = keyframes`
  0% {
    background-position: 0% 0%;
  }
  50% {
    background-position: 100% 100%;
  }
  100% {
    background-position: 0% 0%;
  }
`;

export const normalizeGradients = (
  gradient?: IReqoreEffectGradient | IReqoreEffectGradient[]
): IReqoreEffectGradient[] => {
  if (!gradient) return [];
  return Array.isArray(gradient) ? gradient : [gradient];
};

/**
 * Returns the primary (first) gradient. Convenience for callers that only care
 * about a single gradient's stops/colors/animation — preserves pre-array
 * semantics.
 */
export const getPrimaryGradient = (
  gradient?: IReqoreEffectGradient | IReqoreEffectGradient[]
): IReqoreEffectGradient | undefined => normalizeGradients(gradient)[0];

/**
 * Returns a new gradient (or gradient list) with `patch` merged into the
 * primary entry. Use this when a consumer needs to override e.g. `borderColor`
 * from intent without losing the multi-gradient list shape.
 */
export const patchPrimaryGradient = (
  gradient: IReqoreEffectGradient | IReqoreEffectGradient[] | undefined,
  patch: Partial<IReqoreEffectGradient>
): IReqoreEffectGradient | IReqoreEffectGradient[] | undefined => {
  if (!gradient) return gradient;
  if (Array.isArray(gradient)) {
    if (gradient.length === 0) return gradient;
    return [{ ...gradient[0], ...patch }, ...gradient.slice(1)];
  }
  return { ...gradient, ...patch };
};

const buildGradientLayer = (
  g: IReqoreEffectGradient,
  colorString: string,
  box: 'padding-box' | 'border-box'
): string => {
  const type = g.type || 'linear';
  const directionOrShape =
    type === 'linear'
      ? g.direction || 'to right'
      : [g.shape || 'circle', g.size, g.direction || 'at center']
          .filter(Boolean)
          .join(' ');
  return `${type}-gradient(${directionOrShape}${colorString}) ${box}`;
};

/**
 * The `box-shadow` a (non-text) glow paints. Exported so a surface that needs
 * shadow layers of its own — an inset ring, a raised highlight — can compose
 * them with the glow in one declaration instead of overriding it. `opacity`
 * applies here as it does to a text glow.
 */
export const getGlowBoxShadow = (
  theme: IReqoreTheme,
  glow: NonNullable<IReqoreEffect['glow']>
): string =>
  normalizeGlows(glow)
    .map((g) => {
      const color = getColorFromMaybeString(theme, g.color);
      const painted = g.opacity !== undefined && g.opacity < 1 ? rgba(color, g.opacity) : color;

      // `size` 0 still means the default 2px spread, as it always has; `spread` is exact.
      // An offset is written only when set, so a centred glow is the same CSS as ever.
      const offset = (v?: number) => (v ? `${v}px` : '0');
      return `${g.inset ? 'inset ' : ''}${offset(g.x)} ${offset(g.y)} ${g.blur || 0}px ${
        g.spread ?? (g.size || 2)
      }px ${painted}`;
    })
    .join(', ');

/** Every glow in `effect.glow`, whether it was given as one or as a list. */
export const normalizeGlows = (glow?: IReqoreEffectGlow | IReqoreEffectGlow[]): IReqoreEffectGlow[] => {
  if (!glow) return [];
  return Array.isArray(glow) ? glow : [glow];
};

/**
 * The first glow: the one whose `when` a glow without its own follows, and the one a text glow
 * paints.
 */
export const getPrimaryGlow = (
  glow?: IReqoreEffectGlow | IReqoreEffectGlow[]
): IReqoreEffectGlow | undefined => normalizeGlows(glow)[0];

/**
 * `box-shadow` rules for a surface that paints shadow layers of its own (a
 * raised highlight, an inset ring, a floating lift) AND may carry an effect
 * glow. `StyledEffect` paints the glow as a `box-shadow` too, so the surface's
 * later declaration would win and the glow would never show — the two are
 * composed into one declaration instead, under the glow's own trigger state
 * when it has one. Shared by `ReqoreNavRail` and `ReqoreButtonRail`.
 */
export const withGlow = (theme: IReqoreTheme, effect: IReqoreEffect | undefined, own: string) =>
  getGlowCss(getGlowShadows(theme, effect?.glow, own));

/** A state of an element that changes which of its glows are drawn. */
export type TReqoreGlowState = 'hover' | 'focus' | 'active';

const GLOW_STATES: TReqoreGlowState[] = ['hover', 'focus', 'active'];

/** When each glow of a list is drawn: by its own `when`, or else by the first glow's. */
const getGlowWhens = (glows: IReqoreEffectGlow[]): TReqoreGlowWhen[] => {
  const first = glows[0]?.when ?? 'always';

  return glows.map((glow, index) => (index ? glow.when : undefined) ?? first);
};

/** Whether a glow drawn by `when` is drawn while `states` hold. */
const isGlowDrawn = (when: TReqoreGlowWhen, states: TReqoreGlowState[]) =>
  when === 'always' ||
  // a resting glow gives way to the pointer: drawn until the element is hovered
  (when === 'rest' ? !states.includes('hover') : states.includes(when));

export interface IReqoreGlowShadows {
  /** The `box-shadow` drawn at rest, when there is one to draw. */
  rest?: string;
  /**
   * The `box-shadow` in each combination of states that changes what is drawn, fewest states
   * first: a rule for more states is more specific, so it wins where they all hold.
   */
  states: { states: TReqoreGlowState[]; shadow: string }[];
}

/**
 * The `box-shadow` of a glow list in each state: what a surface draws at rest, hovered, focused
 * and pressed, and in each combination of them. Each glow is drawn by its own `when` (the first
 * glow's when it has none), and `own`, a surface's own shadow layers, is drawn under the glows in
 * every state. A list whose glows all share one `when` gives one rule for that state, as ever.
 */
export const getGlowShadows = (
  theme: IReqoreTheme,
  glow?: IReqoreEffectGlow | IReqoreEffectGlow[],
  own?: string
): IReqoreGlowShadows => {
  const glows = normalizeGlows(glow);
  const whens = getGlowWhens(glows);
  const shadowOf = (states: TReqoreGlowState[]) => {
    const drawn = glows.filter((_, index) => isGlowDrawn(whens[index], states));
    const layers = [drawn.length ? getGlowBoxShadow(theme, drawn) : '', own ?? ''];

    return layers.filter(Boolean).join(', ');
  };
  // the states that change what is drawn: a resting glow is one of hover's
  const relevant = GLOW_STATES.filter((state) =>
    whens.some((when) => when === state || (state === 'hover' && when === 'rest'))
  );
  const combinations = relevant
    .reduce<TReqoreGlowState[][]>(
      (sets, state) => [...sets, ...sets.map((set) => [...set, state])],
      [[]]
    )
    .filter((set) => set.length)
    .sort((a, b) => a.length - b.length);

  return {
    rest: shadowOf([]) || undefined,
    states: combinations.map((states) => ({ states, shadow: shadowOf(states) || 'none' })),
  };
};

/**
 * The CSS of `getGlowShadows`: the shadow at rest, and one rule for each combination of states.
 * A rule that needs a hover holds only where the pointer hovers (`reqoreMedia.hover`), so a
 * finger's tap leaves no ring behind and a resting glow stays where nothing hovers.
 */
export const getGlowCss = ({ rest, states }: IReqoreGlowShadows) => css`
  ${rest ? `box-shadow: ${rest};` : ''}
  ${states
    .map(({ states: held, shadow }) => {
      const rule = `&${held.map((state) => `:${state}`).join('')} { box-shadow: ${shadow}; }`;

      return held.includes('hover') ? `@media ${reqoreMedia.hover} { ${rule} }` : rule;
    })
    .join('\n')}
`;

/**
 * Props every effect-based component styles itself with, and nothing it renders should get.
 * A DOM tag drops most of them on its own, but `color` is an HTML attribute, and a component
 * given as `as` (`animated.div`, re-resizable, a router link, react-aria's `DateInput`) receives
 * every prop and writes them onto its own element — `theme="[object Object]"` and the like.
 * Components built on `StyledEffect` inherit this filter (styled-components combines it with
 * their own `shouldForwardProp`).
 */
/**
 * What an effect does to the words of the box it is drawn on, and to how that box is drawn: their
 * spacing, case, weight, style, line, colour and type, the box's size and alignment of text, and its
 * filters and opacity. `StyledEffect` draws it, and so does a box that is no effect element (a table
 * row's cells, from the row's `_effect`), from this one place.
 */
/**
 * The line an effect draws through or under its words (`lineThrough`, else `underline`; a string
 * is the whole `text-decoration`), or `undefined` where it asks for none.
 */
export const getEffectTextDecoration = (effect?: IReqoreEffect): string | undefined => {
  if (effect?.lineThrough) {
    return typeof effect.lineThrough === 'string' ? effect.lineThrough : '2px solid line-through';
  }

  if (effect?.underline) {
    return typeof effect.underline === 'string' ? effect.underline : 'underline';
  }

  return undefined;
};

export const getEffectWordsCss = (effect: IReqoreEffect, theme: IReqoreTheme) => {
  const weight = !effect.weight
    ? undefined
    : typeof effect.weight === 'number'
      ? effect.weight
      : WEIGHT_TO_NUMBER[effect.weight];

  return css`
    ${effect.spaced
      ? css`
          letter-spacing: ${effect.spaced}px;
        `
      : undefined}

    ${effect.uppercase
      ? css`
          text-transform: uppercase;
        `
      : undefined}

    ${weight
      ? css`
          font-weight: ${weight} !important;
        `
      : undefined}

    ${effect.italic
      ? css`
          font-style: italic;
        `
      : undefined}

    ${getEffectTextDecoration(effect)
      ? css`
          text-decoration: ${getEffectTextDecoration(effect)};
        `
      : undefined}

    ${effect.noWrap
      ? css`
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
        `
      : undefined}

    ${effect.tabularNums
      ? css`
          font-variant-numeric: tabular-nums;
        `
      : undefined}

    ${effect.color
      ? css`
          color: ${getColorFromMaybeString(theme, effect.color)} !important;
        `
      : undefined}

    ${effect.fontFamily
      ? css`
          font-family: ${getFontFamily(effect.fontFamily)} !important;
        `
      : undefined}

    ${effect.borderStyle
      ? css`
          border-style: ${effect.borderStyle} !important;
        `
      : undefined}

    ${effect.textSize
      ? css`
          font-size: ${isStringSize(effect.textSize)
            ? `${getTextSize(theme, effect.textSize as TSizes)}px`
            : effect.textSize} !important;
        `
      : undefined}

    ${effect.lineHeight !== undefined
      ? css`
          line-height: ${effect.lineHeight};
        `
      : undefined}

    ${effect.textAlign
      ? css`
          width: 100%;
          text-align: ${effect.textAlign};
        `
      : undefined}

    ${effect.grayscale
      ? css`
          filter: grayscale(100%);
        `
      : undefined}
    ${effect.blur
      ? css`
          filter: blur(${effect.blur}px);
        `
      : undefined}
    ${effect.backgroundBlur
      ? css`
          backdrop-filter: blur(${effect.backgroundBlur}px);
          -webkit-backdrop-filter: blur(${effect.backgroundBlur}px);
        `
      : undefined}
    ${effect.sepia
      ? css`
          filter: sepia(100%);
        `
      : undefined}
    ${effect.invert
      ? css`
          filter: invert(100%);
        `
      : undefined}
    ${effect.opacity || effect.opacity === 0
      ? css`
          opacity: ${effect.opacity};
        `
      : undefined}
    ${effect.brightness
      ? css`
          filter: brightness(${effect.brightness}%);
        `
      : undefined}
    ${effect.contrast
      ? css`
          filter: contrast(${effect.contrast}%);
        `
      : undefined}
    ${effect.saturate
      ? css`
          filter: saturate(${effect.saturate}%);
        `
      : undefined}
  `;
};

const REQORE_EFFECT_STYLE_PROPS = ['color', 'effect', 'intent', 'isText', 'theme'];

export const StyledEffect = styled.span.withConfig({
  shouldForwardProp: omitStyleProps(...REQORE_EFFECT_STYLE_PROPS),
})`
  // If gradient was supplied
  ${({ effect, theme, minimal, active, transparent, isText }: IReqoreTextEffectProps) => {
    const gradients = normalizeGradients(effect?.gradient);
    if (!effect || gradients.length === 0) {
      return undefined;
    }

    // Build padding-box layers (the actual fill) for every gradient in the list.
    const paddingLayers: string[] = [];
    const paddingLayersActive: string[] = [];
    // `surface` on the first gradient: the ring is the gradient, the fill is a colour.
    const surfaceColor =
      !isText && gradients[0].surface && !gradients[0].borderColor
        ? getColorFromMaybeString(theme, gradients[0].surface)
        : undefined;

    gradients.forEach((g, index) => {
      if (index === 0 && surfaceColor) {
        const fill = `linear-gradient(${surfaceColor}, ${surfaceColor}) padding-box`;
        paddingLayers.push(fill);
        paddingLayersActive.push(fill);
        return;
      }

      const colors = createEffectGradient(
        theme,
        g.colors,
        minimal ? 0.05 : 0,
        !isText && minimal && !active,
        false,
        transparent
      );
      const colorsActive = createEffectGradient(
        theme,
        g.colors,
        0.05,
        minimal,
        true,
        transparent
      );
      paddingLayers.push(buildGradientLayer(g, colors, 'padding-box'));
      paddingLayersActive.push(buildGradientLayer(g, colorsActive, 'padding-box'));
    });

    // The first gradient drives readable-text, animation, and border behaviour
    // (multi-gradient borders would visually fight each other; one is enough).
    const primary = gradients[0];

    // Determine the text color based on the primary gradient
    let color: TReqoreHexColor | undefined;
    if (!effect.color) {
      color = surfaceColor
        ? (getColorFromMaybeString(theme, primary.surface!) as TReqoreHexColor)
        : getGradientMix(theme, primary.colors);
    }

    let borderColor: string;
    let borderHoverColor: string;

    if (primary.borderColor) {
      borderColor = `${getColorFromMaybeString(theme, primary.borderColor)}`;
      borderHoverColor = `${changeLightness(
        getColorFromMaybeString(theme, primary.borderColor),
        0.15
      )}`;
    } else if (!isText) {
      borderColor = 'transparent';
      borderHoverColor = 'transparent';

      // A `surface` ring shows the gradient's own colours; the default ring is a
      // lighter echo of the fill it borders.
      const borderGradientColors: string = createEffectGradient(
        theme,
        primary.colors,
        surfaceColor ? 0 : 0.15,
        minimal
      );
      const borderGradientColorsActive: string = createEffectGradient(
        theme,
        primary.colors,
        surfaceColor ? 0.1 : 0.25,
        minimal
      );

      paddingLayers.push(buildGradientLayer(primary, borderGradientColors, 'border-box'));
      paddingLayersActive.push(
        buildGradientLayer(primary, borderGradientColorsActive, 'border-box')
      );
    }

    const gradient = paddingLayers.join(', ');
    const gradientActive = paddingLayersActive.join(', ');
    // An interactive gradient lit: under the pointer, on focus and while pressed.
    const gradientLit = css`
      background: ${gradientActive};
      border-color: ${borderHoverColor} !important;

      ${primary.animate === 'hover' ||
      (primary.animate === 'active' && active) ||
      primary.animate === 'always'
        ? css`
            background-size: 200% 200%;
            animation: ${StyledGradientKeyframes} ${primary.animationSpeed || 2}s linear infinite;
          `
        : undefined}
    `;

    return css`
      background: ${active ? gradientActive : gradient};
      border-color: ${borderColor} !important;

      ${color && !minimal && !transparent
        ? css`
            color: ${getReadableColorFrom(getColorFromMaybeString(theme, color), false)} !important;
            &::placeholder {
              color: ${rgba(
                getReadableColorFrom(getColorFromMaybeString(theme, color), false),
                0.7
              )} !important;
            }
          `
        : undefined}

      ${primary.animate === 'always' || (primary.animate === 'active' && active)
        ? css`
            background-size: 200% 200%;
            animation: ${StyledGradientKeyframes} ${primary.animationSpeed || 2}s linear infinite;
          `
        : undefined}

      ${effect.interactive &&
      css`
        cursor: pointer;

        &:focus,
        &:active {
          ${gradientLit}
        }

        @media ${reqoreMedia.hover} {
          &:hover {
            ${gradientLit}
          }
        }
      `}
    `;
  }}

  ${({ effect, theme, isText }: IReqoreTextEffectProps) => {
    const primaryGlow = getPrimaryGlow(effect?.glow);

    if (!effect || !effect.glow || !primaryGlow) {
      return undefined;
    }

    // a box glow: each glow in the states its own `when` names
    if (!isText) {
      return getGlowCss(getGlowShadows(theme, effect.glow));
    }

    // a text glow paints the first glow, in the states its `when` names
    const color = getColorFromMaybeString(
      theme,
      primaryGlow.color === 'main' ? 'main:lighten:2' : primaryGlow.color
    );
    const blur = primaryGlow.blur || 0;
    const opacity = primaryGlow.opacity || 1;
    const glow = css`
      color: ${Colors.LIGHT};
      text-shadow: 0 0 ${blur}px ${rgba(color, opacity)},
        0 0 ${blur + 5}px ${rgba(color, opacity)}, 0 0 ${blur + 10}px ${rgba(color, opacity)},
        0 0 1px ${rgba(getReadableColorFrom(color), opacity)},
        0 0 2px ${rgba(getReadableColorFrom(color), opacity)},
        0 0 3px ${rgba(getReadableColorFrom(color), opacity)};
    `;

    if (primaryGlow.when === 'always' || !primaryGlow.when) {
      return glow;
    }

    // a resting text glow: always where nothing hovers, and where something does until it hovers
    if (primaryGlow.when === 'rest') {
      return css`
        @media not ${reqoreMedia.hover} {
          ${glow}
        }
        @media ${reqoreMedia.hover} {
          &:not(:hover) {
            ${glow}
          }
        }
      `;
    }

    if (primaryGlow.when === 'hover') {
      return css`
        @media ${reqoreMedia.hover} {
          &:hover {
            ${glow}
          }
        }
      `;
    }

    if (primaryGlow.when === 'focus') {
      return css`
        &:focus {
          ${glow}
        }
      `;
    }

    if (primaryGlow.when === 'active') {
      return css`
        &:active {
          ${glow}
        }
      `;
    }
  }}

  ${({ effect, theme }: IReqoreTextEffectProps) =>
    effect ? getEffectWordsCss(effect, theme) : undefined}
`;

// `attrs` only needs to add `isText` — styled-components already forwards all
// other props. Spreading `...props` here re-injects `className`, which styled-
// components then concatenates on top of the prop className, duplicating any
// custom class (e.g. `reqore-link` / `reqore-span`) on every text-effect element.
//
// `inline` and `block` pick the display below. Neither is the element's: a `p` or `span` drops
// them, but a component given as `as` would write them onto its own element.
export const StyledTextEffect = styled(StyledEffect)
  .withConfig({ shouldForwardProp: omitStyleProps('block', 'inline') })
  .attrs({ isText: true })`
  display: ${({ inline, block }) => (inline ? 'inline' : block ? 'block' : 'inline-block')};

  ${({ effect }: IReqoreTextEffectProps) =>
    effect && effect.gradient
      ? css`
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: transparent !important;
        `
      : undefined}

  ${({ effect, theme }: IReqoreTextEffectProps) => {
    if (!effect?.frost) {
      return undefined;
    }

    const frost = typeof effect.frost === 'boolean' ? {} : effect.frost;
    const color = getColorFromMaybeString(theme, frost.color || 'main:lighten:8');
    const opacity = frost.opacity ?? 0.72;
    const shadowOpacity = frost.shadowOpacity ?? 0.28;
    const blur = frost.blur ?? 0.4;

    return css`
      color: transparent !important;
      background: linear-gradient(
        180deg,
        ${rgba(color, Math.min(opacity + 0.18, 1))},
        ${rgba(color, opacity * 0.52)}
      );
      -webkit-background-clip: text !important;
      background-clip: text !important;
      -webkit-text-fill-color: transparent !important;
      text-shadow:
        0 1px 0 ${rgba(Colors.LIGHT, shadowOpacity)},
        0 -1px 0 ${rgba(Colors.DARK, shadowOpacity * 0.7)},
        0 0 ${blur}px ${rgba(color, shadowOpacity)};
    `;
  }}
`;

export const ReqoreEffect = ({ children, ...rest }: IReqoreTextEffectProps) => {
  return (
    <StyledEffect className='reqore-effect' {...rest}>
      {children}
    </StyledEffect>
  );
};

export const ReqoreTextEffect = ({ children, className, ...rest }: IReqoreTextEffectProps) => {
  return (
    <StyledTextEffect className={`${className || ''} reqore-text-effect`} {...rest}>
      {children}
    </StyledTextEffect>
  );
};
