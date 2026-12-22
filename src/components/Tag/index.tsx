import classNames from 'classnames';
import _size from 'lodash/size';
import { getContrast, mix, parseToRgb, rgba, saturate, tint } from 'polished';
import React, { forwardRef, HTMLAttributes, useCallback, useContext, useMemo } from 'react';
import { css } from 'styled-components';
import { ReqorePopover, useReqoreTheme } from '../..';
import { reqoreMedia } from '../../constants/breakpoints';
import { CONTROL_ICON_OPACITY } from '../../constants/colors';
import { SYSTEM_FONT } from '../../constants/fonts';
import { ReqoreFlushTextTagContext } from '../../context/FlushTextTagContext';
import { IReqoreSurface, ReqoreSurfaceContext } from '../../context/SurfaceContext';
import {
  BADGE_RADIUS_FROM_RADIUS_SIZE,
  BADGE_RADIUS_FROM_SIZE,
  BADGE_SIZE_TO_PX,
  resolveRadius,
  TAG_HORIZONTAL_PADDING_FROM_SIZE,
  TAG_VERTICAL_PADDING_FROM_SIZE,
  TAG_ICON_FROM_SIZE,
  TAG_RADIUS_FROM_RADIUS_SIZE,
  TAG_RADIUS_FROM_SIZE,
  TAG_SIZE_TO_PX,
  TSizes,
} from '../../constants/sizes';
import { getControlTextSize, getTagTextSize } from '../../helpers/typeScale';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getColorFromMaybeString,
  getFocusRingColor,
  getOpaqueColor,
  getReadableAccentColor,
  getReadableColor,
  getReadableColorFrom,
  isAchromatic,
} from '../../helpers/colors';
import styled, {
  listReqoreStyleProps,
  omitStyleProps,
  REQORE_CONTROL_GROUP_CHILD_PROPS,
  TReqoreStylePropKeys,
} from '../../helpers/styled';
import {
  ActiveIconScale,
  getTapAreaSize,
  InactiveIconScale,
  RaisedElement,
  ReadOnlyElement,
  TapArea,
  tapAreaMark,
  TapAreaRoom,
  TReqoreTapArea,
} from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IReqoreReadOnly,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreLoading,
  IWithReqoreMinimal,
  IWithReqoreTooltip,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import {
  IReqoreEffect,
  StyledEffect,
  StyledTextEffect,
  TReqoreColor,
  TReqoreEffectColor,
  TReqoreHexColor,
} from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { ReqoreTooltipComponent } from '../TooltipComponent';

/**
 * How much of the tag the colour paints.
 *
 * - `'solid'` — the colour fills the tag and the label takes the readable colour for
 *   it. The default, and the look every tag had before this prop existed.
 * - `'soft'` — an outlined status pill: the colour draws the border and the label (and
 *   its icons), over a 20% wash of the same colour.
 * - `'text'` — only the label and its icons carry the colour; no border and no
 *   background.
 */
export type TReqoreTagAppearance = 'solid' | 'soft' | 'text';

/** The colours a `soft` or `text` tag is painted with, resolved once per colour. */
export interface IReqoreTagAppearanceColors {
  /** Label, icons and the remove button: the colour at a shade that reads on the tag. */
  text: TReqoreHexColor;
  background: string;
  hoverBackground: string;
  /** Soft only: the ring drawn inside the tag's edge. */
  border?: string;
  /** Behind the `labelKey` half of a key/value tag. */
  keyBackground: string;
  /** Behind the remove button and actions on hover. */
  buttonHoverBackground: string;
}

/** Share of the colour laid over the surface behind a soft tag. */
export const TAG_SOFT_BACKGROUND_OPACITY = 0.2;

/**
 * Resolves the colours of a `soft` or `text` tag.
 *
 * The label has to read against what it actually sits on: for a soft tag that is the
 * 20% wash over the theme's surface, for a text tag the surface itself. So the label
 * is the tag's own colour pushed lighter (dark theme) or darker (light theme) until it
 * reaches a 4.5:1 contrast there — a green label stays green, only a shade that reads.
 * With no colour at all the tag is neutral: the surface's readable text colour plays
 * the part of the colour.
 */
export const getTagAppearanceColors = (
  theme: IReqoreTheme,
  appearance: Exclude<TReqoreTagAppearance, 'solid'>,
  color?: TReqoreColor
): IReqoreTagAppearanceColors => {
  const surface = getOpaqueColor(theme.main);
  const base = getOpaqueColor(
    color && color !== 'transparent' ? color : getReadableColorFrom(surface)
  );

  if (appearance === 'soft') {
    const background = mix(TAG_SOFT_BACKGROUND_OPACITY, base, surface) as TReqoreHexColor;
    const text = getReadableAccentColor(base, background);

    return {
      text,
      background: rgba(base, TAG_SOFT_BACKGROUND_OPACITY),
      hoverBackground: rgba(base, TAG_SOFT_BACKGROUND_OPACITY + 0.1),
      border: rgba(text, 0.6),
      keyBackground: rgba(base, 0.15),
      buttonHoverBackground: rgba(base, 0.25),
    };
  }

  const text = getReadableAccentColor(base, surface);

  return {
    text,
    background: 'transparent',
    hoverBackground: rgba(text, 0.1),
    keyBackground: rgba(getReadableColorFrom(surface), 0.08),
    buttonHoverBackground: rgba(text, 0.15),
  };
};

export interface IReqoreTagAction
  extends IWithReqoreTooltip, IReqoreDisabled, IReqoreIntent, HTMLAttributes<HTMLSpanElement> {
  icon: IReqoreIconName;
  show?: boolean | 'hover';
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /**
   * The action's area for a finger, where the primary pointer is coarse, as a button's `tapArea`: `true` for
   * 44px each way, a number for px of its own. What is drawn does not change; the tag stops clipping what it
   * holds there, so the area reaches past the tag's edge.
   */
  tapArea?: TReqoreTapArea;
}

export interface IReqoreCustomTagProps
  extends
    IWithReqoreTooltip,
    IReqoreDisabled,
    IReqoreReadOnly,
    IWithReqoreMinimal,
    IWithReqoreFluid,
    IWithReqoreEffect,
    IWithReqoreLoading,
    IWithReqoreFlat,
    IWithReqoreCustomTheme {
  fixed?: boolean | 'key' | 'label';
  /**
   * A tag inside a sentence: it flows with the text around it and wraps across lines as a word does, each line's
   * piece keeping its own edge and fill (box-decoration-break: clone), and its whole label shown, never cut. A
   * tag in prose was an unbreakable box, so on a phone the text before it, the tag and the text after it took a
   * line each.
   */
  inline?: boolean;
  align?: 'left' | 'right' | 'center';
  size?: TSizes;
  label?: string | number;
  labelKey?: string | number;
  onRemoveClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  icon?: IReqoreIconName;
  leftIconProps?: IReqoreIconProps;
  rightIcon?: IReqoreIconName;
  iconColor?: TReqoreEffectColor;
  leftIconColor?: TReqoreEffectColor;
  rightIconColor?: TReqoreEffectColor;
  rightIconProps?: IReqoreIconProps;
  color?: TReqoreEffectColor;
  actions?: IReqoreTagAction[];
  width?: string;
  /**
   * Upper bound on the tag's width, as any CSS length (`'30ch'`, `'240px'`,
   * `'min(100%, 30ch)'`). A label longer than the box is truncated with an ellipsis.
   *
   * This is not `width`. `width` FIXES the box, so a short label is padded out to it
   * and a long one is still clipped; `maxWidth` only caps it, so a short tag keeps its
   * natural size and only a long one shortens.
   *
   * Only the LABEL truncates. The icons, the label key and the actions keep their full
   * size, because they are the parts a reader cannot reconstruct — a truncated `POST`
   * key or a half-drawn remove button tells them nothing, while a shortened URL still
   * shows what kind of thing it is. Pair it with `tooltip` so the whole value stays
   * reachable.
   *
   * Has no effect with `wrap`, which makes the label flow onto more lines instead, or
   * with `width`, which has already fixed the box.
   */
  maxWidth?: string;
  /**
   * Which part of a capped label is dropped. Defaults to `'end'`.
   *
   * - `'end'` — the tail goes: `https://host/webhooks/paddle-notif…`
   * - `'middle'` — the middle goes, and both ends survive:
   *   `https://host/we…paddle-notifications`
   *
   * Reach for `'middle'` when the values share a prefix and differ at the end — URLs
   * on one host, paths under one root, ids with a common namespace. Dropping the tail
   * there renders every one of them identically, which is the opposite of what a label
   * is for.
   *
   * Both are pure CSS: the whole label stays in the DOM either way, so it is still
   * selectable, copyable, findable with the browser's own search and read out in full
   * by a screen reader. Nothing about the value is thrown away to make it fit.
   *
   * Needs `maxWidth` — there is nothing to drop until the label is capped.
   *
   * `'middle'` splits the label into two elements, and does so whether or not it
   * actually overflows — CSS cannot know that without measuring, which is exactly what
   * this avoids. The rendered text is unchanged, but a test asking for the label by
   * text has to match across the boundary: read `.reqore-tag`'s `textContent` rather
   * than reaching for a single text node.
   */
  truncate?: 'end' | 'middle';
  /**
   * A ref to the element that cuts the label: `.reqore-tag-label` when the tag drops the
   * label's end, the label's first part (`.reqore-tag-label-head`) when it drops the middle,
   * and the label's own box otherwise. Its `scrollWidth` past its `clientWidth` says the label
   * is cut, so a host can fade it, or offer the whole label, without reaching into the tag.
   */
  labelRef?: React.Ref<HTMLSpanElement>;
  asBadge?: boolean;
  intent?: TReqoreIntent;
  wrap?: boolean;
  rounded?: boolean;
  /**
   * Override the size used to derive the tag's border-radius. Defaults to `size`.
   */
  radiusSize?: TSizes;
  labelAlign?: 'left' | 'right' | 'center';
  labelEffect?: IReqoreEffect;
  labelKeyAlign?: 'left' | 'right' | 'center';
  labelKeyEffect?: IReqoreEffect;
  as?: string | React.ElementType;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow. The same
   * `RaisedElement` used by Panel, Button, Callout and EntityRow, so a raised tag sits
   * in the same material as the raised surfaces around it.
   */
  raised?: boolean;
  /**
   * Size of the tag's vertical padding. Defaults to `'normal'` (4px), the value the
   * tag used before this was configurable.
   *
   * Worth knowing when sizing a tag down: with `wrap` set the tag uses `min-height`
   * rather than a fixed height, so the box grows to its label and `size` stops
   * governing the height — the label's own text size and this padding are what
   * remain. Scaling it independently is what lets a tag sit inline in prose without
   * pushing the line apart.
   */
  paddingSize?: TSizes;
  /**
   * How the tag aligns against surrounding text. Defaults to `'middle'`, which centres
   * the box on the text's midline and is right for a tag standing on its own.
   *
   * `'baseline'` instead sits the tag's own label on the text baseline, which is what
   * you want for a tag used inline in a sentence — the label lines up with the words
   * either side rather than the box floating between them.
   */
  verticalAlign?: 'baseline' | 'middle' | 'top' | 'bottom';
  compact?: boolean;
  /**
   * How much of the tag the colour (`intent`, `color`, or `effect.color` when neither is
   * set) paints. Defaults to `'solid'`, the look every tag had before this prop.
   *
   * - `'soft'` — outlined status pill: the colour draws a 1px border and the label and
   *   icons, over a 20% wash of itself (GitHub / Linear style status chips).
   * - `'text'` — only the label and icons carry the colour; no border, no background.
   *
   * The label takes the colour at a shade that reads on the tag (4.5:1 against the
   * theme's surface), so the same intent works on dark and light themes. `minimal`
   * has no effect on a soft or text tag, and neither does `flat={false}`'s border —
   * the appearance decides the whole look. The border is drawn inside the tag's edge,
   * so a soft tag is exactly as big as a solid one.
   */
  appearance?: TReqoreTagAppearance;
  /**
   * With `appearance='text'`: the tag is its words and its icons, and nothing around them. No inset
   * at its sides, and the line height of the text around it instead of a tag's height, so it starts
   * on the edge the words beside it start on (a value in a column, a state beside a name). A leading
   * icon keeps the tag's own gap to the label; `leftIconProps` sizes it (a small dot:
   * `{ size: '8px' }`) and can widen the gap (`margin: 'right'`, `marginSize`). A solid or a soft tag
   * keeps its inset, which its fill needs, so it ignores this. On by default in the text of a
   * `ReqoreEntityRow` and a `ReqoreSeverityRow`; `flush={false}` keeps the inset there.
   */
  flush?: boolean;
  /**
   * Tooltip shown on the remove ("X") affordance rendered when `onRemoveClick`
   * is set. Defaults to `'Remove'`.
   */
  removeTooltip?: string;
  /**
   * The remove cross's area for a finger, where the primary pointer is coarse, as an action's
   * `tapArea`: `true` for 44px each way, a number for px of its own. What is drawn does not change;
   * the tag stops clipping what it holds there, so the area reaches past the tag's edge.
   */
  removeTapArea?: TReqoreTapArea;
}
export interface IReqoreTagProps
  extends
    Omit<React.HTMLAttributes<HTMLSpanElement>, 'children' | 'color'>,
    IReqoreCustomTagProps {}

export interface IReqoreTagStyle extends IReqoreTagProps {
  theme: IReqoreTheme;
  removable?: boolean;
  interactive?: boolean;
  /** Transient: `readOnly` is a real DOM attribute, so it has to be renamed on the
      way into the styled span or React writes `readonly=""` onto it. */
  $readOnly?: boolean;
  color?: TReqoreColor;
  $wrap?: boolean;
  $hasWidth?: boolean;
  $maxWidth?: string;
  /** True when the label is capped and must shorten rather than push the box wider. */
  $capped?: boolean;
  /** Set for a `soft` or `text` tag only: a solid tag keeps its original rules. */
  $appearance?: TReqoreTagAppearance;
  $appearanceColors?: IReqoreTagAppearanceColors;
  /** A flush text tag (`flush` with `appearance='text'`): words, with no tag's box around them. */
  $flush?: boolean;
  /** A minimal tag on a known surface (`ReqoreSurfaceContext`): its wash and its words, worked out there. */
  $minimalColours?: IReqoreMinimalTagColours;
  /** A minimal tag coloured `transparent`: it draws no wash. */
  $transparent?: boolean;
  /** An action or the remove cross has a tap area (`tapArea`): under a coarse pointer the tag
      stops clipping it. */
  $tapAreaRoom?: boolean;
}

/**
 * Every tag prop that only styles or configures the tag. None of them reaches the rendered
 * element — the `span`, or a component given as `as`. The compiler checks the record against
 * `IReqoreTagStyle`, so a new prop that is not added here fails the build instead of leaking.
 */
export const REQORE_TAG_STYLE_PROPS = listReqoreStyleProps<
  TReqoreStylePropKeys<IReqoreTagStyle, React.HTMLAttributes<HTMLSpanElement>>
>({
  actions: true,
  align: true,
  appearance: true,
  asBadge: true,
  compact: true,
  customTheme: true,
  disabled: true,
  effect: true,
  fixed: true,
  flat: true,
  flush: true,
  fluid: true,
  icon: true,
  iconColor: true,
  inheritCustomTheme: true,
  intent: true,
  interactive: true,
  label: true,
  labelAlign: true,
  labelEffect: true,
  labelKey: true,
  labelKeyAlign: true,
  labelKeyEffect: true,
  labelRef: true,
  leftIconColor: true,
  leftIconProps: true,
  loading: true,
  loadingIconType: true,
  maxWidth: true,
  minimal: true,
  onRemoveClick: true,
  paddingSize: true,
  radiusSize: true,
  raised: true,
  readOnly: true,
  removable: true,
  removeTooltip: true,
  removeTapArea: true,
  rightIcon: true,
  rightIconColor: true,
  rightIconProps: true,
  rounded: true,
  size: true,
  skeleton: true,
  theme: true,
  tooltip: true,
  truncate: true,
  verticalAlign: true,
  width: true,
  wrap: true,
  inline: true,
});

// The layout flags a containing `ReqoreControlGroup` hands the tag are not the element's either
// (`fill` is an SVG attribute, so a `span` would keep it).

/**
 * A minimal tag draws on the surface it sits on, so its colours come from that surface, not from its theme: a tag's
 * theme is the app's or an ancestor's custom one, while what it sits on may be a white button, a light panel or a
 * coloured one (a badge on a white button drew white words on a white wash). The words around a tag are drawn to read
 * on that surface, so a minimal tag starts from them (`currentColor`): its words are those words, or those words
 * pulled toward its colour, and its wash is a little of them.
 */

/**
 * The wash of a minimal tag with no colour, or a grey one: a darkened copy of the words around it, laid thinly over
 * the surface. Under light words (a dark or a coloured surface) it is a little lighter than a near-black surface and a
 * little darker than a coloured one, so the words keep their contrast; under dark words (a light surface) it is a
 * grey, darker than the surface. One mix serves every surface, with no theme to ask: on a dark theme it is within a
 * level or two of the white wash at 8% it was, on a light one of the black wash at 30%.
 *
 * `[opacity, share of the words]` per strength: at rest, under the pointer (or a grey colour at rest, `muted`, which
 * adds nothing a wash of the words does not, so it is a step stronger: a 20% wash of grey over white was the white),
 * and a grey one under the pointer.
 */
const MINIMAL_WASH_STEPS = [
  [30, 43],
  [40, 49],
  [50, 53],
] as const;

export const uncolouredMinimalWash = (hovered?: boolean, grey?: boolean): string => {
  const [opacity, words] = MINIMAL_WASH_STEPS[Number(!!hovered) + Number(!!grey)];

  return `color-mix(in srgb, color-mix(in srgb, currentColor ${words}%, black) ${opacity}%, transparent)`;
};

/** How much of a minimal tag's words is its colour; the rest is the words around it (`minimalWordsColour`). */
const MINIMAL_WORDS_SHARE = 0.3;

/**
 * The words of a minimal tag with a colour: the words around it pulled toward its colour. The colour it is pulled
 * toward is placed so that beside white words, a dark surface's, it gives the light tint of the colour a minimal tag's
 * words always were; beside black words, a light surface's, it gives a dark shade of the colour, which reads there.
 */
export const minimalWordsColour = (color: string): string =>
  `color-mix(in srgb, ${minimalWordsToward(color)} ${MINIMAL_WORDS_SHARE * 100}%, currentColor)`;

/** The colour a minimal tag's words are pulled toward, `MINIMAL_WORDS_SHARE` of them (`minimalWordsColour`). */
const minimalWordsToward = (color: string): string => {
  const { red, green, blue } = parseToRgb(saturate(1, tint(0.8, color)));
  const toward = (channel: number) =>
    Math.min(
      255,
      Math.max(0, Math.round((channel - (1 - MINIMAL_WORDS_SHARE) * 255) / MINIMAL_WORDS_SHARE))
    );

  return `rgb(${toward(red)}, ${toward(green)}, ${toward(blue)})`;
};

/** WCAG's least contrast for small text: what a minimal tag's words reach on its wash. */
export const MINIMAL_TAG_WORDS_CONTRAST = 4.5;

export interface IReqoreMinimalTagColours {
  background: string;
  hoverBackground: string;
  words: string;
}

const isOpaqueColour = (colour: string): boolean => {
  try {
    const parsed = parseToRgb(colour);

    return !('alpha' in parsed) || parsed.alpha === 1;
  } catch {
    return false;
  }
};

/**
 * A minimal tag's wash and words on a surface its host knows (`ReqoreSurfaceContext`): the wash the CSS draws from
 * the words around it (`uncolouredMinimalWash`), or a coloured tag's tint, and those words where they reach
 * `MINIMAL_TAG_WORDS_CONTRAST` on it (and on its hover wash, for a tag that can be pressed). Where they do not, dark
 * words under a darker wash on a mid-grey or an amber button, a link's blue in a title, the words are the readable
 * one of white and black on the wash, pulled toward a coloured tag's colour where that still reads. A tag coloured
 * `transparent` draws no wash. Undefined where the surface or the words are not one opaque colour.
 */
export const getMinimalTagColours = (
  { surface, words }: IReqoreSurface,
  color?: string,
  transparent?: boolean,
  interactive?: boolean
): IReqoreMinimalTagColours | undefined => {
  if (!isOpaqueColour(surface) || !isOpaqueColour(words)) {
    return undefined;
  }

  const coloured = !transparent && !!color && !isAchromatic(color as TReqoreHexColor);
  const grey = !transparent && !!color && !coloured;
  let background: string;
  let hoverBackground: string;
  let restChip: string;
  let hoverChip: string;

  if (coloured) {
    background = rgba(color, 0.2);
    hoverBackground = rgba(color, 0.5);
    restChip = mix(0.2, color, surface);
    hoverChip = mix(0.5, color, surface);
  } else {
    const [restOpacity, restShare] = MINIMAL_WASH_STEPS[Number(grey)];
    const [hoverOpacity, hoverShare] = MINIMAL_WASH_STEPS[1 + Number(grey)];
    const restWash = mix(restShare / 100, words, '#000000');
    const hoverWash = mix(hoverShare / 100, words, '#000000');

    background = transparent ? 'transparent' : rgba(restWash, restOpacity / 100);
    hoverBackground = rgba(hoverWash, hoverOpacity / 100);
    restChip = transparent ? surface : mix(restOpacity / 100, restWash, surface);
    hoverChip = mix(hoverOpacity / 100, hoverWash, surface);
  }

  const chips = interactive ? [restChip, hoverChip] : [restChip];
  const leastContrast = (candidate: string) =>
    Math.min(...chips.map((chip) => getContrast(candidate, chip)));
  const wordsFrom = (base: string) =>
    coloured ? mix(MINIMAL_WORDS_SHARE, minimalWordsToward(color), base) : base;
  const hostWords = wordsFrom(words);

  if (leastContrast(hostWords) >= MINIMAL_TAG_WORDS_CONTRAST) {
    return { background, hoverBackground, words: hostWords };
  }

  const readable =
    leastContrast('#ffffff') >= leastContrast('#000000') ? '#ffffff' : '#000000';
  const readableWords = wordsFrom(readable);

  return {
    background,
    hoverBackground,
    words: leastContrast(readableWords) >= MINIMAL_TAG_WORDS_CONTRAST ? readableWords : readable,
  };
};

export const StyledTag = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(...REQORE_TAG_STYLE_PROPS, ...REQORE_CONTROL_GROUP_CHILD_PROPS),
})<IReqoreTagStyle>`
  display: inline-flex;
  /* safe: what is wider than the tag starts at its start and is cut at its end only,
     never at both ends as a centred overflow is */
  justify-content: safe center;
  flex-shrink: 0;
  align-items: stretch;
  /* Only when the caller has not asked for a family. StyledTag extends StyledEffect,
     so an unconditional declaration here always won the cascade over effect.fontFamily
     — which is why ReqoreDataView had to force monospace back on with a specificity-
     boosted descendant override instead of just setting the effect.
     NO BACKTICKS in this comment: it lives inside a template literal and they end it. */
  ${({ effect }: IReqoreTagStyle) =>
    !effect?.fontFamily &&
    css`
      font-family: ${SYSTEM_FONT};
    `}
  overflow: hidden;
  vertical-align: ${({ verticalAlign = 'middle' }) => verticalAlign};
  font-size: ${({ size, theme }) => getTagTextSize(theme, size)}px;
  line-height: 1.1;

  min-width: ${({ size, asBadge }) => (asBadge ? BADGE_SIZE_TO_PX[size] : TAG_SIZE_TO_PX[size])}px;
  /* An explicit cap wins over the implicit one: a caller asking for 30ch means 30ch
     even inside a container wider than that, and 100% would let the tag grow past it. */
  max-width: ${({ $maxWidth, fixed }) =>
    $maxWidth ?? (fixed !== true ? '100%' : undefined)};
  flex: ${({ fluid, fixed }) => (fixed === true ? '0 0 auto' : fluid ? '1 auto' : '0 0 auto')};
  justify-self: ${({ fixed, fluid }) =>
    fixed === true ? 'flex-start' : fluid ? 'stretch' : undefined};
  border: ${({ theme, color, flat = true }) =>
    !flat ? `1px solid ${changeLightness(color || theme.main, 0.2)}` : 0};
  /* Same flat !== false guard as EntityRow / FeatureCard / Callout: the inset
     highlight and the border are two ways of drawing the same edge, so a tag that
     already has a border does not also get the raised shading. */
  ${({ raised, flat = true }) => raised && flat !== false && RaisedElement}
  border-radius: ${({ asBadge, size, radiusSize, rounded }) =>
    rounded === false
      ? undefined
      : asBadge
        ? `${resolveRadius(size, radiusSize, BADGE_RADIUS_FROM_SIZE, BADGE_RADIUS_FROM_RADIUS_SIZE)}px`
        : `${resolveRadius(size, radiusSize, TAG_RADIUS_FROM_SIZE, TAG_RADIUS_FROM_RADIUS_SIZE)}px`};
  width: ${({ width }) => width || undefined};
  transition: all 0.2s ease-out;
  /* The focus ring's width and place at rest, so the transition fades only its colour in. */
  outline-width: 2px;
  outline-color: transparent;
  outline-offset: -2px;

  /* A tag inside a sentence (inline): inline all the way down, so it breaks across lines with the text around
     it, each piece drawn whole; its label is shown in full. NO BACKTICKS in this comment. */
  ${({ inline }: IReqoreTagStyle) =>
    inline &&
    css`
      display: inline;
      flex: none;
      min-width: 0;
      max-width: none;
      overflow: visible;
      vertical-align: baseline;
      line-height: inherit;
      white-space: normal;
      overflow-wrap: anywhere;
      -webkit-box-decoration-break: clone;
      box-decoration-break: clone;

      .reqore-tag-content,
      .reqore-tag-content > *,
      .reqore-tag-label {
        display: inline;
        min-height: 0;
        white-space: normal;
        overflow: visible;
        text-overflow: clip;
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
      }

      /* The leading icon stays one small box on the line of the words after it: a flex box inside an
         inline one would take a line of its own. */
      .reqore-tag-key-content {
        display: inline-flex;
        min-height: 0;
        vertical-align: middle;
      }
    `}

  ${({ align }) => {
    if (align === 'left') {
      return css`
        margin-right: auto;
      `;
    }

    if (align === 'right') {
      return css`
        margin-left: auto;
      `;
    }

    if (align === 'center') {
      return css`
        margin: 0 auto;
      `;
    }
  }}

  ${InactiveIconScale};

  ${({ $wrap, $hasWidth }) =>
    $wrap || $hasWidth
      ? css`
          min-height: ${({ size, asBadge }) =>
            asBadge ? BADGE_SIZE_TO_PX[size] : TAG_SIZE_TO_PX[size]}px;
        `
      : css`
          height: ${({ size, asBadge }) =>
            asBadge ? BADGE_SIZE_TO_PX[size] : TAG_SIZE_TO_PX[size]}px;
        `}

  /* How a MINIMAL tag colours its label: from the words around it, which are drawn to read on the
     surface the tag sits on (see uncolouredMinimalWash).

     Minimal paints the colour at 20% alpha, so what the label actually sits on
     is mostly the surface underneath — not the colour. For a CHROMATIC colour the
     label is those words pulled toward the colour (minimalWordsColour): a light
     tint of it on a dark surface, a dark shade of it on a light one. For an
     ACHROMATIC one there is no tint to take: a 20% wash of grey over the surface
     IS the surface, so the label is the words around it, exactly as the no-colour
     case does.

     It used to take a light tint on every surface, so on a light one the label
     was white on white; and before that an achromatic one fell through to the
     readable colour for the colour at FULL strength: a near-white muted intent is
     light, so that returned BLACK on a near-black page. */
  ${({
    theme,
    color,
    labelKey,
    minimal,
    $appearanceColors,
    $minimalColours,
    $transparent,
  }: IReqoreTagStyle) => {
    if ($appearanceColors) {
      return undefined;
    }

    return css`
      background-color: ${minimal
        ? $minimalColours
          ? $minimalColours.background
          : $transparent
            ? 'transparent'
            : color && color !== 'transparent' && !isAchromatic(color)
              ? rgba(color, 0.2)
              : uncolouredMinimalWash(false, !!color && color !== 'transparent')
        : color || changeLightness(theme.main, 0.1)};
      color: ${minimal
        ? $minimalColours
          ? $minimalColours.words
          : !$transparent && color && color !== 'transparent' && !isAchromatic(color)
            ? minimalWordsColour(color)
            : 'inherit'
        : // a translucent fill (the muted intent) is read as it is drawn, over the surface under the tag
          color && color !== 'transparent'
          ? getReadableColorFrom(color, undefined, undefined, undefined, theme.originalMain)
          : getReadableColorFrom(
              changeLightness(theme.main, 0.1),
              undefined,
              undefined,
              undefined,
              theme.originalMain
            )};

      ${StyledTagKeyWrapper} {
        background-color: ${labelKey ? rgba('#000000', minimal ? 0.1 : 0.3) : undefined};
      }
    `;
  }}

  ${({ theme, color, interactive, minimal, effect, $appearanceColors, $minimalColours, $transparent }) =>
    interactive && !$appearanceColors
      ? css`
          cursor: pointer;
          @media ${reqoreMedia.hover} {
            &:hover {
              .reqore-tag-content,
              .reqore-tag-key-content {
                ${ActiveIconScale}
              }

              ${!effect?.gradient &&
              css`
                background-color: ${minimal
                  ? $minimalColours
                    ? $minimalColours.hoverBackground
                    : !$transparent && color && !isAchromatic(color)
                      ? rgba(color, 0.5)
                      : uncolouredMinimalWash(true, !$transparent && !!color)
                  : color || changeLightness(theme.main, 0.15)};
                color: ${minimal
                  ? ($minimalColours?.words ?? 'inherit')
                  : color
                    ? getReadableColorFrom(color, undefined, undefined, undefined, theme.originalMain)
                    : getReadableColor(theme, undefined, undefined)};
              `}
            }
          }
        `
      : undefined}

  /* Soft and text tags: the colour draws the label (and, soft, the ring and a wash)
     instead of filling the tag. The ring is an inset shadow rather than a border so a
     soft tag keeps the exact box of a solid one — side by side in a group they line
     up — and it replaces any flat={false} border and the raised shading. */
  ${({ $appearance, $appearanceColors, labelKey, interactive, effect }: IReqoreTagStyle) =>
    $appearanceColors &&
    css`
      background-color: ${$appearanceColors.background};
      color: ${$appearanceColors.text};
      border: 0;
      box-shadow: ${$appearanceColors.border
        ? `inset 0 0 0 1px ${$appearanceColors.border}`
        : 'none'};

      ${StyledTagKeyWrapper} {
        background-color: ${labelKey ? $appearanceColors.keyBackground : undefined};
      }

      ${interactive &&
      css`
        cursor: pointer;
        @media ${reqoreMedia.hover} {
          &:hover {
            .reqore-tag-content,
            .reqore-tag-key-content {
              ${ActiveIconScale}
            }

            ${!effect?.gradient &&
            css`
              background-color: ${$appearanceColors.hoverBackground};
            `}
          }
        }
      `}

      &:focus,
      &:active {
        outline-color: ${$appearance === 'soft'
          ? $appearanceColors.border
          : rgba($appearanceColors.text, 0.5)};
      }
    `}

  ${({ disabled }) =>
    disabled &&
    css`
      opacity: 0.5;
      pointer-events: none;
      cursor: not-allowed;
    `}

  /* Read only is NOT disabled: the tag keeps its pointer events, so its tooltip and
     its actions still answer — it only stops advertising itself as something to
     press. Same meaning the prop has on ReqoreButton, ReqoreCheckbox and
     ReqoreRating. Last, so it wins over the interactive block's cursor: pointer. */
  ${({ $readOnly }) =>
    $readOnly &&
    css`
      ${ReadOnlyElement};
    `}

  /* Only gate on hover where hover exists — see the same guard on ReqorePanel.
     On touch a \`show: 'hover'\` tag action would otherwise be display:none with
     no route to it at all. */
  @media ${reqoreMedia.hoverCapable} {
    &:not(:hover) {
      .reqore-tag-action-hidden {
        display: none;
      }
    }
  }

  /* A flush text tag is words: no tag's height or least width, and the line height of the words
     around it. Its sides have no inset (its parts below). */
  ${({ $flush }) =>
    $flush &&
    css`
      height: auto;
      min-height: 0;
      min-width: 0;
      line-height: inherit;
    `}

  /* An action's or the remove cross's area for a finger (tapArea) reaches past the tag: under a
     coarse pointer the tag does not clip it, and the key's surface keeps the tag's corners, which
     the clip used to give it. */
  ${({ $tapAreaRoom }) => TapAreaRoom($tapAreaRoom)}
  ${({ $tapAreaRoom }) =>
    $tapAreaRoom &&
    css`
      @media ${reqoreMedia.coarsePointer} {
        && > .reqore-tag-key-content {
          border-top-left-radius: inherit;
          border-bottom-left-radius: inherit;
        }
      }
    `}

  /* Inside the edge, where a clipping box around the tag (a cell, a scrolling group) cannot cut it. */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => getFocusRingColor(theme)};
    outline-offset: -2px;
    /* At once, not eased in: see the button's ring. */
    transition: none;
  }
`;

const StyledTagKeyWrapper = styled.span<{
  size: TSizes;
  $wrap?: boolean;
  $hasWidth?: boolean;
  $capped?: boolean;
  $flush?: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  /* A key normally GROWS to share the tag with the label, which is what gives an
     uncapped key/value tag its even split. Under a cap that split is wrong twice
     over: the key takes half the width to render four characters, and the label is
     left with too little room for a tail it is not allowed to shrink — so the tail
     runs out past the tag's edge with a hole where the key's unused half was. Capped,
     the key takes what it needs and the label gets the rest. */
  flex: ${({ hasKey, fixed, $capped }) =>
    hasKey ? (fixed === 'key' || $capped ? '0 0 auto' : 1) : undefined};
  flex-shrink: 0;
  min-height: 100%;
  padding-left: ${({ size, hasIcon, $flush }) =>
    hasIcon && !$flush && `${TAG_HORIZONTAL_PADDING_FROM_SIZE[size]}px`};
  padding-right: ${({ size, padOnRight, $flush }) =>
    padOnRight && !$flush && `${TAG_HORIZONTAL_PADDING_FROM_SIZE[size]}px`};
`;

const StyledTagContentWrapper = styled.span<{
  size: TSizes;
  $wrap?: boolean;
  $hasWidth?: boolean;
  $capped?: boolean;
  $truncates?: boolean;
}>`
  display: flex;
  align-items: center;
  /* safe: a label wider than the wrapper starts at its start, so only its end is cut */
  justify-content: safe center;
  flex: ${({ fixed }) => (fixed === 'label' ? '0 0 auto' : 1)};
  min-height: 100%;

  /* This wrapper is what makes a capped tag possible, and by default it is what makes
     it impossible. It refuses to shrink so a label is never squashed inside a fluid
     tag — correct when the tag sizes to its content, but with a cap it means the box
     cannot get narrower than the text, so the tag's own overflow:hidden clips it. And
     because the content is CENTRED, it clips at BOTH ends: "https://host/a/b" renders
     as "ps://host/a/", and a label key disappears off the left entirely.

     min-width is the other half: a flex item defaults to min-width:auto, which is its
     content's width, so flex-shrink alone still cannot take it below the text.

     A tag with no cap is still held to its container (max-width: 100%), so a long label
     in a narrow box met the same clip. Without a key, the wrapper is the label's only
     share of the tag, so it may go below its text there too ($truncates): the label then
     ends in an ellipsis. With a key it keeps its floor, which is what splits the tag
     evenly between the key and the label. */
  ${({ $capped, $truncates }) =>
    $capped
      ? css`
          flex-shrink: 1;
          min-width: 0;
          justify-content: flex-start;
        `
      : css`
          flex-shrink: 0;
          ${$truncates &&
          css`
            min-width: 0;
          `}
        `}
`;

const StyledTagContent = styled(StyledTextEffect)<{
  size: TSizes;
  $paddingSize?: TSizes;
  $wrap?: boolean;
  $hasWidth?: boolean;
  $capped?: boolean;
  $truncates?: boolean;
  /** Flush: no inset, only the tag's gap after an icon or a key before it (`$gapBefore`). */
  $flush?: boolean;
  $gapBefore?: boolean;
}>`
  ${({ $capped, $truncates }) =>
    ($capped || $truncates) &&
    css`
      min-width: 0;
    `}
  padding: ${({ $paddingSize = 'normal', size, $flush, $gapBefore }) =>
    $flush
      ? `0 0 0 ${$gapBefore ? TAG_HORIZONTAL_PADDING_FROM_SIZE[size] : 0}px`
      : `${TAG_VERTICAL_PADDING_FROM_SIZE[$paddingSize]}px ${TAG_HORIZONTAL_PADDING_FROM_SIZE[size]}px`};
  min-height: 100%;
  display: flex;
  align-items: center;
  flex: 1;

  ${({ labelAlign }) => css`
    justify-content: ${labelAlign === 'left'
      ? 'flex-start'
      : labelAlign === 'right'
        ? 'flex-end'
        : 'safe center'};
  `}

  ${({ $wrap, $hasWidth }) =>
    !$wrap && !$hasWidth
      ? css`
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        `
      : css`
          word-break: break-word;
        `}
`;

const StyledTagContentKey = styled(StyledTagContent)`
  flex: 1;

  ${({ $wrap, $hasWidth }) =>
    !$wrap && !$hasWidth
      ? undefined
      : css`
          word-break: break-word;
        `}
`;

/**
 * Room above and below a truncating label's line, given back by a negative margin.
 *
 * A box that hides its overflow clips at its padding edge, and a tag's line is 1.1 times its
 * text: a glyph that hangs below that line, the tail of a `g` or the underscore of `_id`, was
 * cut off with the overflow. The padding moves the clip past the glyph and the margin takes the room back, so
 * the label sits where it did and only its end is cut.
 */
const TRUNCATED_LABEL_INK_ROOM = css`
  padding-top: 0.2em;
  padding-bottom: 0.2em;
  margin-top: -0.2em;
  margin-bottom: -0.2em;
`;

/**
 * The label's own box when the tag is capped.
 *
 * text-overflow needs a block box: StyledTagContent is a flex container (that is how
 * the label is vertically centred), and its text child is an ANONYMOUS flex item,
 * which cannot take text-overflow — the declaration already on StyledTagContent has
 * therefore never produced an ellipsis, only a hard clip. Giving the label a real
 * element of its own is what turns the clip into an ellipsis. A tag with a key, a
 * wrapping tag and a tag given a width keep exactly the DOM they had.
 *
 * This is Appendix A.9 ("cascade ellipsis, never apply to the wrapper") applied to the
 * tag: the slot clips, the text-bearing element inside it ellipsizes, and only the
 * LABEL is wrapped so the icons and the label key keep their natural width.
 *
 * It is also rendered for a tag with no cap whose label nothing else shapes (no key,
 * no wrap, no width, not fixed): such a tag is held to its container, and a label
 * longer than that box ends in an ellipsis rather than being cut at both ends.
 */
const StyledTruncatedLabel = styled.span`
  min-width: 0;
  max-width: 100%;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  ${TRUNCATED_LABEL_INK_ROOM}
`;

/**
 * A label that drops its MIDDLE rather than its tail.
 *
 * CSS has no middle ellipsis, so the label is split in two and flexbox is left to do
 * the work: the head may shrink and ellipsizes when it does, the tail never shrinks.
 * The result reads `head…tail`, and it re-flows with the box — no measuring, no
 * resize observer, and no character count that is wrong at a different font size.
 *
 * The whole label is still in the DOM, in order, so selecting the tag copies the
 * complete value and a screen reader reads it out whole. That is the part a JS
 * shortener cannot match: it deletes the characters it hides.
 */
const StyledMiddleTruncatedLabel = styled.span`
  min-width: 0;
  max-width: 100%;
  display: flex;
  white-space: nowrap;
`;

const StyledTruncatedLabelHead = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  ${TRUNCATED_LABEL_INK_ROOM}
`;

/* Never shrinks: it is the half the caller asked to keep. */
const StyledTruncatedLabelTail = styled.span`
  flex-shrink: 0;
  white-space: nowrap;
`;

/**
 * Where to cut a label whose middle is dropped.
 *
 * The last third is pinned. Enough to tell apart values that differ only at the end —
 * two webhooks on one host, two ids in one namespace — without pinning so much that
 * the head has no room left to say what kind of thing it is.
 */
const MIDDLE_TRUNCATE_TAIL_RATIO = 3;

/** Split a label for middle truncation, by code point so a surrogate pair survives. */
const splitTagLabel = (label: string): [string, string] => {
  const characters = Array.from(label);
  const tailLength = Math.floor(characters.length / MIDDLE_TRUNCATE_TAIL_RATIO);

  if (!tailLength) {
    return [label, ''];
  }

  return [
    characters.slice(0, characters.length - tailLength).join(''),
    characters.slice(characters.length - tailLength).join(''),
  ];
};

const StyledButtonWrapper = styled.span.withConfig({
  shouldForwardProp: omitStyleProps('color'),
})<IReqoreTagStyle & { $tapArea?: TReqoreTapArea }>`
  flex-shrink: 0;
  font-size: ${({ size, theme }) => getControlTextSize(theme, size)}px;
  width: ${({ size }) => BADGE_SIZE_TO_PX[size]}px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.2s ease-out;

  ${({ color, effect, $appearanceColors }) => css`
    .reqore-icon {
      transform: scale(0.85);
    }
    @media ${reqoreMedia.hover} {
      &:hover {
        cursor: pointer;
        background-color: ${$appearanceColors
          ? $appearanceColors.buttonHoverBackground
          : color && !effect?.gradient
            ? changeLightness(color, 0.09)
            : rgba('#000000', 0.2)};

        .reqore-icon {
          transform: scale(1);
        }
      }
    }
  `}

  /* A finger's area past the action (tapArea), under a coarse pointer only. */
  ${({ $tapArea }) =>
    getTapAreaSize($tapArea) &&
    css`
      position: relative;
    `}
  ${({ $tapArea }) => TapArea($tapArea)}
`;

const ReqoreTag = forwardRef<HTMLSpanElement, IReqoreTagProps>(
  (
    {
      tooltip,
      label,
      labelKey,
      icon,
      rightIcon,
      className,
      onClick,
      size = 'normal',
      paddingSize,
      onRemoveClick,
      actions,
      asBadge,
      intent,
      color,
      minimal,
      customTheme,
      inheritCustomTheme,
      wrap = false,
      width,
      maxWidth,
      truncate = 'end',
      leftIconColor,
      rightIconColor,
      iconColor,
      labelKeyAlign = 'left',
      labelAlign,
      labelEffect,
      labelKeyEffect,
      labelRef,
      leftIconProps,
      rightIconProps,
      loading,
      loadingIconType,
      compact,
      readOnly,
      removeTooltip = 'Remove',
      removeTapArea,
      appearance = 'solid',
      flush,
      ...rest
    }: IReqoreTagProps,
    ref
  ) => {
    const theme: IReqoreTheme = useReqoreTheme(
      'main',
      customTheme,
      undefined,
      undefined,
      inheritCustomTheme
    );

    const flushTextTag = useContext(ReqoreFlushTextTagContext);

    // If color or intent was specified, set the color
    const getCustomColor = useCallback(
      (itemIntent?: TReqoreIntent): TReqoreHexColor => {
        const customColor: TReqoreHexColor = itemIntent
          ? theme.intents[itemIntent]
          : getColorFromMaybeString(theme, color);

        if (customColor?.length === 9) {
          return customColor;
        }

        return customColor;
      },
      [theme, color]
    );

    const leftIcon: IReqoreIconName = loading
      ? `Loader${loadingIconType || ''}Line`
      : icon || leftIconProps?.icon;

    const hasLeftIcon = !!leftIcon || !!leftIconProps?.image;
    // flush is a text tag's: a solid or a soft one keeps the inset its fill needs
    const isFlush = (flush ?? flushTextTag) && appearance === 'text';
    const hasRightIcon = !!rightIcon || !!rightIconProps?.image;

    /* A cap only truncates when there is nothing else already deciding the label's
       shape: `wrap` asks for more lines instead of fewer characters, and `width` has
       already fixed the box. Honouring all three at once would mean guessing which
       the caller meant. */
    const capped = !!maxWidth && !wrap && !width;
    /* With no cap the tag is still held to its container (max-width: 100%). A label with
       nothing else deciding its shape (no wrap, no width, not fixed) ends in an ellipsis
       there rather than running past the tag's edge. A tag with a key keeps its even
       split, so it is left as it was. */
    const truncates =
      !capped && !wrap && !width && !labelKey && rest.fixed !== true && rest.fixed !== 'label';

    /* Split once per label rather than per render. Only a string can be cut in the
       middle — a numeric label is short by nature and has no meaningful halves. */
    const middleParts = useMemo(
      () =>
        capped && truncate === 'middle' && typeof label === 'string'
          ? splitTagLabel(label)
          : undefined,
      [capped, truncate, label]
    );

    /* A read-only tag is not offering to be pressed, so it does not light up on
       hover either — but it stays clickable, exactly as `readOnly` does on a
       button, because refusing the CHANGE is the picker's job and not the tag's. */
    const interactive = !!onClick && !rest.disabled && !readOnly;

    const tagColor = getCustomColor(intent);
    /* A minimal tag on a surface its host knows works out its wash and its words there; elsewhere the CSS takes
       the words around it. `transparent` is a colour a caller names for no wash: resolved, it is the page's. */
    const surface = useContext(ReqoreSurfaceContext);
    const transparentColour = !intent && color === 'transparent';
    /* A soft or text tag with no intent and no colour takes its colour from
       effect.color, the one other place a caller can name one. */
    const appearanceColor =
      tagColor ||
      (rest.effect?.color ? getColorFromMaybeString(theme, rest.effect.color) : undefined);
    const appearanceColors = useMemo(
      () =>
        appearance === 'soft' || appearance === 'text'
          ? getTagAppearanceColors(theme, appearance, appearanceColor)
          : undefined,
      [appearance, theme, appearanceColor]
    );

    /* When effect.color IS the soft / text tag's colour, it has been turned into a
       readable shade already — left in the effect it would repaint the label in the
       raw colour, which is what the appearance exists to avoid. */
    const effectColorIsTagColor = !!appearanceColors && !tagColor && !!rest.effect?.color;

    const minimalColours = useMemo(
      () =>
        minimal && surface && !appearanceColors && !rest.effect?.gradient
          ? getMinimalTagColours(surface, tagColor, transparentColour, interactive)
          : undefined,
      [minimal, surface, appearanceColors, rest.effect?.gradient, tagColor, transparentColour, interactive]
    );

    const effect = useMemo(
      () => ({
        ...rest.effect,
        ...(effectColorIsTagColor ? { color: undefined } : {}),
        gradient: intent ? undefined : rest.effect?.gradient,
        interactive,
      }),
      [intent, interactive, effectColorIsTagColor, JSON.stringify(rest.effect)]
    );

    const removable = !!onRemoveClick && !rest.disabled;
    const controlsTakeAFinger = useMemo(
      () =>
        (removable && !!getTapAreaSize(removeTapArea)) ||
        !!actions?.some((action) => action.show !== false && getTapAreaSize(action.tapArea)),
      [actions, removable, removeTapArea]
    );

    return (
      <ReqoreTooltipComponent
        {...rest}
        Component={StyledTag}
        tooltip={tooltip}
        theme={theme}
        effect={effect}
        width={width}
        $maxWidth={maxWidth}
        labelKey={labelKey}
        color={tagColor}
        $appearance={appearanceColors ? appearance : undefined}
        $appearanceColors={appearanceColors}
        $flush={isFlush}
        $minimalColours={minimalColours}
        $transparent={transparentColour}
        $tapAreaRoom={controlsTakeAFinger}
        className={`${className || ''} reqore-tag`}
        size={size}
        ref={ref}
        asBadge={asBadge}
        minimal={minimal}
        removable={!!onRemoveClick}
        interactive={interactive}
        $readOnly={readOnly}
        /* `interactive`, not `onClick`, decides the tab stop. A read-only tag
           keeps its handler — refusing the CHANGE is the picker's job, not the
           tag's — but it has stopped advertising itself as something to press,
           and a tab stop is that same advertisement made to the keyboard. Wired
           off the one flag so the cursor, the hover effect and the tab order
           cannot disagree about whether this tag is pressable. A pressable tag
           keeps a `tabIndex` it is given, as a button does: a tag inside a
           control that is itself the tab stop (a chip in a text editor) is
           reached with that control's own keys, not with Tab. */
        tabIndex={interactive ? (rest.tabIndex ?? 0) : undefined}
        $wrap={wrap}
        $hasWidth={!!width}
      >
        {labelKey || hasLeftIcon ? (
          <StyledTagKeyWrapper
            size={size}
            className='reqore-tag-key-content'
            onClick={rest.disabled ? undefined : onClick}
            $wrap={wrap}
            $hasWidth={!!width}
            $capped={capped}
            hasKey={!!labelKey}
            hasIcon={hasLeftIcon}
            padOnRight={!label && !labelKey && !hasRightIcon}
            fixed={rest.fixed}
            $flush={isFlush}
          >
            {leftIcon || leftIconProps?.image ? (
              <ReqoreIcon
                size={`${TAG_ICON_FROM_SIZE[size]}px`}
                color={leftIconColor || iconColor}
                compact={compact}
                effect={{
                  opacity: CONTROL_ICON_OPACITY,
                }}
                {...leftIconProps}
                animation={loading ? 'spin' : leftIconProps?.animation}
                icon={leftIcon}
              />
            ) : null}
            {labelKey && (
              <StyledTagContentKey
                $wrap={wrap}
                $hasWidth={!!width}
                size={size}
                $paddingSize={paddingSize}
                $flush={isFlush}
                $gapBefore={hasLeftIcon}
                labelAlign={labelKeyAlign}
                compact={compact}
                effect={
                  {
                    weight: 'bold',
                    ...labelKeyEffect,
                  } as IReqoreEffect
                }
              >
                {labelKey}
              </StyledTagContentKey>
            )}
          </StyledTagKeyWrapper>
        ) : null}
        {label || label === 0 || hasRightIcon ? (
          <StyledTagContentWrapper
            size={size}
            className='reqore-tag-content'
            onClick={rest.disabled ? undefined : onClick}
            $wrap={wrap}
            $hasWidth={!!width}
            $capped={capped}
            $truncates={truncates}
            hasKey={!!labelKey}
            fixed={rest.fixed}
          >
            {label || label === 0 ? (
              <StyledTagContent
                size={size}
                $paddingSize={paddingSize}
                $wrap={wrap}
                $hasWidth={!!width}
                $capped={capped}
                $truncates={truncates}
                $flush={isFlush}
                $gapBefore={hasLeftIcon || !!labelKey}
                labelAlign={labelAlign || (labelKey ? 'left' : 'center')}
                compact={compact}
                ref={!capped && !truncates ? labelRef : undefined}
                effect={
                  {
                    weight: 'bold',
                    ...labelEffect,
                  } as IReqoreEffect
                }
              >
                {!capped && !truncates ? (
                  label
                ) : middleParts ? (
                  <StyledMiddleTruncatedLabel className='reqore-tag-label'>
                    <StyledTruncatedLabelHead className='reqore-tag-label-head' ref={labelRef}>
                      {middleParts[0]}
                    </StyledTruncatedLabelHead>
                    <StyledTruncatedLabelTail className='reqore-tag-label-tail'>
                      {middleParts[1]}
                    </StyledTruncatedLabelTail>
                  </StyledMiddleTruncatedLabel>
                ) : (
                  <StyledTruncatedLabel className='reqore-tag-label' ref={labelRef}>
                    {label}
                  </StyledTruncatedLabel>
                )}
              </StyledTagContent>
            ) : null}
            {hasRightIcon ? (
              <ReqoreIcon
                icon={rightIcon}
                size={`${TAG_ICON_FROM_SIZE[size]}px`}
                // flush, the icon after the words takes the tag's gap before it and nothing after it
                margin={
                  isFlush
                    ? label || label === 0 || labelKey || hasLeftIcon
                      ? 'left'
                      : undefined
                    : label || (!icon && !labelKey)
                      ? 'right'
                      : 'both'
                }
                color={rightIconColor || iconColor}
                compact={compact}
                effect={{
                  opacity: CONTROL_ICON_OPACITY,
                }}
                {...rightIconProps}
              />
            ) : null}
          </StyledTagContentWrapper>
        ) : null}
        {_size(actions)
          ? actions
              .filter((action) => action.show !== false)
              .map(({ intent, onClick, icon, tooltip, className, tapArea, ...action }, index) => (
                <React.Fragment key={index}>
                  <ReqorePopover
                    component={StyledButtonWrapper}
                    componentProps={{
                      size,
                      color: getCustomColor(intent),
                      onClick: onClick,
                      effect: rest.effect,
                      $appearanceColors: appearanceColors,
                      $tapArea: tapArea,
                      ...tapAreaMark(tapArea),
                      ...action,
                      // MERGED, not replaced, and after the spread: a consumer
                      // passing `className` used to clobber `reqore-tag-action`
                      // and `reqore-tag-action-hidden`, so a `show: 'hover'`
                      // action with a custom class silently stopped hiding.
                      className: classNames(
                        'reqore-tag-action',
                        action.show === 'hover' ? 'reqore-tag-action-hidden' : '',
                        className
                      ),
                    }}
                    {...(tooltip
                      ? typeof tooltip === 'string'
                        ? { tooltip: tooltip }
                        : tooltip
                      : {})}
                    isReqoreComponent
                  >
                    <ReqoreIcon
                      icon={icon}
                      size={`${TAG_ICON_FROM_SIZE[size]}px`}
                      effect={{
                        opacity: CONTROL_ICON_OPACITY,
                      }}
                    />
                  </ReqorePopover>
                </React.Fragment>
              ))
          : null}
        {removable ? (
          <ReqorePopover
            component={StyledButtonWrapper}
            componentProps={{
              size,
              color: getCustomColor(intent),
              className: 'reqore-tag-remove',
              onClick: onRemoveClick,
              effect: rest.effect,
              $appearanceColors: appearanceColors,
              $tapArea: removeTapArea,
              ...tapAreaMark(removeTapArea),
            }}
            isReqoreComponent
            content={removeTooltip}
          >
            <ReqoreIcon icon='CloseLine' size={size} />
          </ReqorePopover>
        ) : null}
      </ReqoreTooltipComponent>
    );
  }
);

export default ReqoreTag;
