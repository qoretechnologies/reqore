import { REQORE_MARQUEE_HOST, REQORE_MARQUEE_TEXT } from '../../hooks/useMarqueeOnHover';
import { size } from 'lodash';
import { mix, parseToRgb, rgba, saturate, tint } from 'polished';
import React, { forwardRef, memo, useCallback, useContext, useMemo } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { css, keyframes } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import { CONTROL_ICON_OPACITY } from '../../constants/colors';
import { CONTROL_GROUP_CHILD_MAX_WIDTH } from '../../constants/controlGroup';
import {
  CONTROL_HORIZONTAL_PADDING_FROM_SIZE,
  CONTROL_VERTICAL_PADDING_FROM_SIZE,
  CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE,
  ICON_FROM_SIZE,
  INDICATOR_SIZE_TO_PX,
  PADDING_FROM_SIZE,
  PILL_RADIUS_MODIFIER,
  resolveRadius,
  SIZE_TO_PX,
  TSizes,
} from '../../constants/sizes';
import { getControlTextSize } from '../../helpers/typeScale';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getColorFromMaybeString,
  getFocusRingColor,
  getGradientMix,
  getMainBackgroundColor,
  getOpaqueColor,
  getReadableAccentColor,
  getReadableColor,
  getReadableColorFrom,
  isAchromatic,
} from '../../helpers/colors';
import { IReqoreSurface, ReqoreBackdropContext, ReqoreSurfaceContext } from '../../context/SurfaceContext';
import { shortcutHasModifier, TReqoreKeyboardShortcut } from '../../helpers/shortcuts';
import styled, {
  listReqoreStyleProps,
  omitStyleProps,
  REQORE_CONTROL_GROUP_CHILD_PROPS,
  TReqoreStylePropKeys,
} from '../../helpers/styled';
import { alignToFlexAlign, getOneLessSize } from '../../helpers/utils';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useReqoreProperty } from '../../hooks/useReqoreContext';
import { useReqoreEffect } from '../../hooks/useReqoreEffect';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  ActiveIconScale,
  DisabledElement,
  InactiveIconScale,
  RaisedElement,
  ReadOnlyElement,
  ScaleIconOnHover,
  StyledActiveContent,
  StyledContent,
  StyledInActiveContent,
  StyledInvisibleContent,
  TapArea,
  tapAreaMark,
  TReqoreTapArea,
} from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IReqoreReadOnly,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreLoading,
  IWithReqoreSize,
  TReqoreTooltipProp,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import {
  getEffectTextDecoration,
  getPrimaryGradient,
  IReqoreEffect,
  ReqoreTextEffect,
  StyledEffect,
  TReqoreColor,
  TReqoreEffectColor,
  TReqoreHexColor,
  TReqoreMultiTypeColor,
  StyledTextEffect,
} from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { ReqoreKeyboardShortcut } from '../KeyboardShortcut';
import { ReqoreHorizontalSpacer, ReqoreSpacer } from '../Spacer';
import ReqoreTag, { IReqoreTagProps } from '../Tag';
import ReqoreTagGroup from '../Tag/group';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export type TReqoreBadge = string | number | IReqoreTagProps;

export type TReqoreButtonIndicatorPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left';

export interface IReqoreButtonIndicatorProps {
  /** Intent used to tint the dot. Resolved from the button's theme intents. Defaults to `danger`. */
  intent?: TReqoreIntent;
  /** Explicit color override. Takes precedence over `intent`. */
  color?: TReqoreColor;
  /** Animate the dot with an expanding, fading pulse ring. Defaults to `false` (static). */
  pulse?: boolean;
  /** Corner the dot is anchored to. Defaults to `top-right`. */
  position?: TReqoreButtonIndicatorPosition;
}

const indicatorPulseKeyframes = keyframes`
  0% {
    transform: scale(1);
    opacity: 0.55;
  }
  70% {
    opacity: 0;
  }
  100% {
    transform: scale(2.6);
    opacity: 0;
  }
`;

export interface IReqoreButtonIndicatorStyle {
  $color: TReqoreColor;
  $diameter: number;
  $offset: number;
  $position: TReqoreButtonIndicatorPosition;
  $pulse?: boolean;
}

export const StyledButtonIndicator = styled.span<IReqoreButtonIndicatorStyle>`
  position: absolute;
  z-index: 2;
  width: ${({ $diameter }) => $diameter}px;
  height: ${({ $diameter }) => $diameter}px;
  border-radius: 50%;
  background-color: ${({ $color }) => $color};
  pointer-events: none;

  ${({ $position, $offset }) => {
    const [vertical, horizontal] = $position.split('-');

    return css`
      ${vertical}: ${$offset}px;
      ${horizontal}: ${$offset}px;
    `;
  }}

  ${({ $pulse, $color }) =>
    $pulse
      ? css`
          &::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background-color: ${$color};
            animation: ${indicatorPulseKeyframes} 1.6s ease-out infinite;
          }
        `
      : undefined};
`;

/**
 * The `<button>` attributes a form reads. `React.HTMLAttributes` (which the button props
 * extend) has none of them, so without these a button could not be a named submit, a reset,
 * or a button that must NOT submit the form it sits in.
 */
export type TReqoreButtonFormAttributes = Pick<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  | 'type'
  | 'name'
  | 'value'
  | 'form'
  | 'formAction'
  | 'formEncType'
  | 'formMethod'
  | 'formNoValidate'
  | 'formTarget'
>;

/** The `<a>` attributes a button rendered as a link takes (see `href`). */
export type TReqoreButtonLinkAttributes = Pick<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'
>;

/**
 * Button props for the primary Reqore action component.
 *
 * Form attributes (`type`, `name`, `value`, `form`, `formAction`, …) reach the `<button>`.
 * There is deliberately NO default `type`: a button inside a `<form>` submits it, as an HTML
 * button does and as a `ReqoreButton` always has — pass `type='button'` for one that must not.
 *
 * `href` renders the button as a real link (`<a href>`), so middle-click, "open in a new tab"
 * and the browser's link semantics work; `target`, `rel`, `download` go with it. A disabled
 * link drops its `href` and is marked `aria-disabled`.
 */
export interface IReqoreButtonProps
  extends React.HTMLAttributes<HTMLButtonElement>,
    TReqoreButtonFormAttributes,
    TReqoreButtonLinkAttributes,
    IReqoreDisabled,
    IReqoreIntent,
    IReqoreReadOnly,
    IWithReqoreLoading,
    IWithReqoreEffect,
    IWithReqoreCustomTheme {
  icon?: IReqoreIconName;
  size?: TSizes;
  minimal?: boolean;
  transparent?: boolean;
  tooltip?: TReqoreTooltipProp;
  fluid?: boolean;
  fixed?: boolean;
  alignSelf?: React.CSSProperties['alignSelf'];
  /**
   * Where the button's icon and words sit when the button is taller than one line of them, as a
   * button a `fill` group stretches to a taller neighbour is: in the middle (the default), at the
   * top or at the bottom.
   */
  verticalContentAlign?: 'top' | 'middle' | 'bottom';
  active?: boolean;
  flat?: boolean;
  animated?: boolean;

  compact?: boolean;
  verticalPadding?: TSizes;

  rightIcon?: IReqoreIconName;
  wrap?: boolean;
  badge?: TReqoreBadge | TReqoreBadge[];

  /**
   * Renders a small dot in a corner of the button to signal importance or a
   * pending event (unread items, a required action, a live status). Distinct
   * from `badge`, which renders content tags inside the button.
   *
   * Pass `true` for a static, danger-tinted dot in the top-right corner, or an
   * object to customize the `intent`/`color`, enable the `pulse` animation, and
   * pick the `position`.
   */
  indicator?: boolean | IReqoreButtonIndicatorProps;

  /**
   * Keyboard shortcut that triggers the button's `onClick`, following the
   * `react-hotkeys-hook` syntax (e.g. `'mod+k'`, `'ctrl+shift+s'`, or an array
   * of alternatives). The `mod` modifier maps to `⌘` on macOS and `Ctrl`
   * elsewhere. Combos that include a modifier also fire while a form field is
   * focused; bare single-key shortcuts do not, to avoid clashing with typing.
   */
  shortcut?: TReqoreKeyboardShortcut;
  /**
   * Whether to render the badge-style hint for `shortcut`. Defaults to `true`,
   * unless globally disabled via the `shortcutHints` UI option.
   */
  shortcutHint?: boolean;

  /**
   * Secondary line under the label.
   *
   * A NODE, not only a string: a menu row's description is prose, and a host
   * that writes its descriptions in markdown has to be able to hand over the
   * drawn result. Every use of this prop here is either a truthiness test in a
   * styled interpolation or `{description}` inside a `ReqoreTextEffect`, and
   * styled-components filters the prop off the DOM element, so a node is drawn
   * exactly where a string was.
   */
  description?: React.ReactNode;
  /**
   * With `wrap`, the badge follows the label on its last line and goes on to the next line only
   * when that line has no room left for it. Without it a wrapping label puts its badge on a line
   * of its own under it. (A label that does not wrap has its badge beside it either way.)
   */
  badgeBesideLabel?: boolean;
  /**
   * The description starts where the label does, under the label rather than under the icon: a
   * list of choices whose icon (a number, a mark) stands apart from their words. For a
   * left-aligned label. On by default for a button with a `leading` node.
   */
  descriptionUnderLabel?: boolean;
  /**
   * A node drawn before the label, in front of the icon where there is one: what an icon name
   * cannot say, such as a keyboard key (`<ReqoreKeyboardShortcut shortcut='1' />`) for a list of
   * answers chosen by their number. It is the caller's to size, and its middle is on the middle of
   * the label's first line, however many lines the label (`wrap`) takes. With
   * `descriptionUnderLabel` the description starts where the label does, past this node.
   */
  leading?: React.ReactNode;
  /**
   * The area a finger can hit, centred on the button, where the primary pointer is coarse: `true`
   * for 44px each way, or px of its own. A small button stays as small as it is drawn, and a tap
   * just beside it still reaches it; with a mouse nothing changes. An ancestor that clips its
   * content cuts the area at its edge.
   */
  tapArea?: TReqoreTapArea;
  maxWidth?: string;
  textAlign?: 'left' | 'center' | 'right';
  iconsAlign?: 'center' | 'sides';
  iconColor?: TReqoreEffectColor;
  leftIconColor?: TReqoreEffectColor;
  rightIconColor?: TReqoreEffectColor;
  leftIconProps?: IReqoreIconProps;
  rightIconProps?: IReqoreIconProps;
  labelEffect?: IReqoreEffect;
  descriptionEffect?: IReqoreEffect;
  label?: React.HTMLAttributes<HTMLButtonElement>['children'];
  as?: string | React.ElementType;
  grow?: 0 | 1 | 2 | 3 | 4;
  shrink?: 0 | 1 | 2 | 3 | 4;
  rounded?: boolean;
  /**
   * Override the size used to derive the button's border-radius. Defaults to `size`.
   * Useful for marketing-style buttons that want a generous radius with a normal text scale.
   */
  radiusSize?: TSizes;

  pill?: boolean;
  circle?: boolean;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow.
   * Best paired with `flat={true}` (no border); suppressed when a border is
   * rendered (`flat={false}`) since the border already provides definition,
   * and suppressed when `transparent` since there is no surface to lift.
   */
  raised?: boolean;
  /**
   * Square chip mode — forces the button to render as a fixed-size square
   * (width = height, both derived from the current `size`), and strips
   * horizontal padding so single-character or icon-only content sits
   * centred. Useful for grids of uniform toggle chips like day-of-week
   * pickers (`M T W T F S S`) where every chip must occupy the same slot
   * regardless of content width.
   *
   * Composes with `size` (drives the side length via `SIZE_TO_PX[size]`),
   * `flat`, `minimal`, `raised`, `active`, `intent`, and `customTheme`.
   * Overrides `fluid`, `grow`, `shrink`, and any inline width — the whole
   * point is that neighbouring chips stay in a rigid grid.
   */
  square?: boolean;
}

export interface IReqoreButtonStyle extends IReqoreButtonProps {
  theme: IReqoreTheme;
  animate?: boolean;
  color?: TReqoreHexColor;
  /** Rendered as an `<a>`: a disabled one says so with `aria-disabled`. */
  $isLink?: boolean;
  /** What is drawn behind it where that is not its theme's surface (ReqoreBackdropContext). */
  $backdrop?: TReqoreHexColor;
}

const getButtonMainColor = (
  theme: IReqoreTheme,
  color?: TReqoreHexColor,
  effect?: IReqoreEffect
) => {
  const primary = getPrimaryGradient(effect?.gradient);
  if (primary) {
    return getGradientMix(theme, primary.colors);
  }

  if (color) {
    return color;
  }

  return theme.main;
};

const getButtonTextColor = ({ minimal, transparent, color, theme, $backdrop }) =>
  minimal || transparent
    ? isAchromatic(color)
      ? getReadableColorFrom(theme.originalMain, true)
      : saturate(1, tint(0.8, color))
    : // a translucent fill (the muted intent) is read as it is drawn, over the surface under the button
      getReadableColorFrom(color, true, undefined, undefined, $backdrop ?? theme.originalMain);

export const StyledAnimatedTextWrapper = styled.span`
  min-width: 5px;
  overflow: hidden;
  position: relative;
  text-align: ${({ textAlign }) => textAlign};
  display: flex;
  flex-flow: column;
  align-items: ${({ textAlign }) => alignToFlexAlign(textAlign)};

  /* A badge beside a wrapping label (badgeBesideLabel): the label and its badge are one paragraph,
     so the badge follows the label's last word and moves on only when that line has run out. */
  ${({ $badgeInLine }) =>
    $badgeInLine
      ? css`
          display: block;
        `
      : null}

  /* Beside a leading node, which is on the label's first line: see StyledButtonLeading. */
  ${({ $besideLeading }) =>
    $besideLeading
      ? css`
          align-self: first baseline;
        `
      : null}
`;

/** The room between a wrapping label and the badge beside it. A line may end here: then the badge
    starts the next line at the label's edge, and the room stays at the end of the line before. */
const StyledBadgeGap = styled.span<{ $width: number }>`
  display: inline-block;
  width: ${({ $width }) => $width}px;
  height: 1px;
`;

/** The badge beside a wrapping label, in the label's line, centred on it. */
const StyledBadgeBesideLabel = styled.span`
  display: inline-flex;
  vertical-align: middle;
  max-width: 100%;
`;

/** What a button draws before its label (`leading`): a node of the caller's, at its own size,
    centred on the label's line as the icon is. Beside a label that may take more lines
    (`$overhang`) it is centred on the first of them: its first item is one line of the label's
    text (LabelLine), in the middle of it, and the two share a baseline. A node taller than that
    line reaches over the button's padding, `$overhang` px at most, so it moves no words. */
const StyledButtonLeading = styled.span<{ $overhang?: number }>`
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  ${({ $overhang }) =>
    $overhang !== undefined
      ? css`
          align-self: first baseline;
          margin-top: -${$overhang}px;
          margin-bottom: -${$overhang}px;
        `
      : null}
`;

/** What a button with a leading node holds on its label's lines, in the middle of the button. */
const StyledLedLine = styled.div`
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
`;

/** One line of the label's text, by a character with no width: as tall as the label's own lines. */
const StyledLabelLine = styled(StyledTextEffect)`
  flex: 0 0 auto;

  &::before {
    content: '\\200b';
  }
`;

const LabelLine = ({ labelEffect }: { labelEffect?: IReqoreEffect }) => {
  const effect = useMemo<IReqoreEffect>(
    () => ({ textSize: labelEffect?.textSize, lineHeight: labelEffect?.lineHeight }),
    [labelEffect?.textSize, labelEffect?.lineHeight]
  );

  return <StyledLabelLine as='span' effect={effect} aria-hidden='true' />;
};

/* Out of reach and out of the tab order: React 18 has no `inert` prop, so it is set on the node. */
const makeInert = (node: HTMLElement | null) => node?.setAttribute('inert', '');
const LEADING_ROOM_STYLE: React.CSSProperties = { visibility: 'hidden', height: 0, overflow: 'hidden' };
const LEADING_HEIGHT_STYLE: React.CSSProperties = { visibility: 'hidden', width: 0, overflow: 'hidden' };

/** The leading node's room, the node drawn again, unseen and out of reach. In the description's row
    it is no taller than nothing, so the description starts where the label does whatever the node's
    width; beside the label's lines (`height`) it is no wider than nothing, so a label shorter than
    the node leaves the button as tall as the node. */
const LeadingRoom = ({ children, height }: { children: React.ReactNode; height?: boolean }) => (
  <StyledButtonLeading
    aria-hidden='true'
    ref={makeInert}
    style={height ? LEADING_HEIGHT_STYLE : LEADING_ROOM_STYLE}
  >
    {children}
  </StyledButtonLeading>
);

/** A description under the label (descriptionUnderLabel): a copy of the icon's room, then the
    words, so they start where the label does whatever the icon's size. */
const StyledDescriptionUnderLabel = styled.div`
  display: flex;
  align-items: flex-start;
  flex-shrink: 0;
  max-width: 100%;

  /* The row's rule outweighs the button's own for a description (never shrunk, as wide as the
     button), which is written later at the same weight: under that one a description beside a
     leading node's or an icon's room took the whole row and ran past the button's edge. */
  && > .reqore-button-description {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

/**
 * Every button prop that only styles the button. None of them reaches the rendered element —
 * the `<button>`, the `<a>`, or a component given as `as` (a router link writes every prop it does
 * not know onto its `<a>`). The compiler checks the record against `IReqoreButtonStyle`, so a new
 * styling prop that is not added here fails the build instead of leaking.
 */
export const REQORE_BUTTON_STYLE_PROPS = listReqoreStyleProps<
  TReqoreStylePropKeys<
    IReqoreButtonStyle,
    React.ButtonHTMLAttributes<HTMLButtonElement> & React.AnchorHTMLAttributes<HTMLAnchorElement>
  >
>({
  active: true,
  alignSelf: true,
  animate: true,
  animated: true,
  badge: true,
  badgeBesideLabel: true,
  circle: true,
  compact: true,
  customTheme: true,
  inheritCustomTheme: true,
  description: true,
  descriptionEffect: true,
  descriptionUnderLabel: true,
  effect: true,
  fixed: true,
  flat: true,
  fluid: true,
  grow: true,
  icon: true,
  iconColor: true,
  iconsAlign: true,
  indicator: true,
  intent: true,
  label: true,
  labelEffect: true,
  leading: true,
  leftIconColor: true,
  leftIconProps: true,
  loading: true,
  loadingIconType: true,
  maxWidth: true,
  minimal: true,
  pill: true,
  radiusSize: true,
  raised: true,
  readOnly: true,
  rightIcon: true,
  rightIconColor: true,
  rightIconProps: true,
  rounded: true,
  shortcut: true,
  shortcutHint: true,
  shrink: true,
  size: true,
  skeleton: true,
  square: true,
  tapArea: true,
  textAlign: true,
  theme: true,
  tooltip: true,
  transparent: true,
  verticalContentAlign: true,
  verticalPadding: true,
  wrap: true,
});

/** An intent drawn as an outline, at its full colour: under the pointer and on keyboard focus. */
const outlineInFullColour = (flat?: boolean) =>
  flat
    ? css`
        box-shadow: inset 0 0 0 1px var(--reqore-button-intent-text);
      `
    : css`
        border-color: var(--reqore-button-intent-text);
      `;

/** A button that draws no surface: its words and icon in the intent, no fill, border or shadow. */
const NoSurface = css`
  color: var(--reqore-button-intent-text);
  background-color: transparent;
  border-color: transparent;
  box-shadow: none;
`;

/** A faint fill in the button's intent. */
const FaintIntentFill = css`
  color: var(--reqore-button-intent-text);
  background-color: color-mix(in srgb, var(--reqore-button-intent-text) 14%, transparent);
`;

export const StyledButton = styled(StyledEffect).withConfig({
  // Its own styling props, and the layout flags a containing ControlGroup hands it (`fill`, its
  // place in a stack, ...); `color` is the button's colour, read by its styles.
  shouldForwardProp: omitStyleProps(
    ...REQORE_BUTTON_STYLE_PROPS,
    ...REQORE_CONTROL_GROUP_CHILD_PROPS,
    'color'
  ),
})<IReqoreButtonStyle>`
  display: flex;
  flex-flow: column;
  justify-content: ${({ verticalContentAlign }) =>
    verticalContentAlign === 'top' ? 'flex-start' : verticalContentAlign === 'bottom' ? 'flex-end' : 'center'};
  /* The page's font (or the theme's, which the layout sets), not the browser's control font:
     a button left to the user-agent stylesheet renders in the platform's form-control face
     whatever font the text around it is in. */
  font-family: inherit;
  font-weight: 570;
  position: relative;
  overflow: hidden;
  vertical-align: middle;
  border: ${({ theme, color, flat, effect }) =>
    !flat ? `1px solid ${changeLightness(getButtonMainColor(theme, color, effect), 0.1)}` : 0};
  padding: ${({ size, compact, verticalPadding = 'normal', square }) =>
    `${
      CONTROL_VERTICAL_PADDING_FROM_SIZE[size] +
      CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding]
    }px ${
      square
        ? 0
        : compact
        ? CONTROL_VERTICAL_PADDING_FROM_SIZE[size]
        : CONTROL_HORIZONTAL_PADDING_FROM_SIZE[size]
    }px`};
  font-size: ${({ size, theme }) => getControlTextSize(theme, size)}px;
  /* The ring's width and place at rest, and no colour: the button's \`transition: all\` then only
     fades the ring's colour in, where it eased from the browser's 3px outline in the text colour. */
  outline-width: 2px;
  outline-color: transparent;
  outline-offset: -2px;

  min-height: ${({ size, verticalPadding = 'normal' }) =>
    SIZE_TO_PX[size] + CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding] * 2}px;
  min-width: ${({ size, square, verticalPadding = 'normal' }) =>
    square
      ? SIZE_TO_PX[size] + CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding] * 2
      : SIZE_TO_PX[size]}px;
  ${({ square, size, verticalPadding = 'normal' }) =>
    square
      ? css`
          width: ${SIZE_TO_PX[size] +
          CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding] * 2}px;
        `
      : null}
  /* A button is never wider than its container, unless it sets its own maxWidth: fixed means it does not
     stretch, not that it may run past what holds it. A fixed button saying a value and its description stayed as
     wide as both on one line, 487-712px in a 346px card on a phone; capped, its label is clipped as any
     button's is, and its description takes as many lines as it needs. Its container's width is what percentages
     are measured against, so a wrapped stack that pulls the button over its padding adds that back: see
     CONTROL_GROUP_CHILD_MAX_WIDTH. */
  max-width: ${({ square, maxWidth, size, verticalPadding = 'normal' }) =>
    square
      ? `${
          SIZE_TO_PX[size] + CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding] * 2
        }px`
      : maxWidth || CONTROL_GROUP_CHILD_MAX_WIDTH};

  ${({ wrap, description }) =>
    !wrap && !description
      ? css`
          max-height: ${({ size, verticalPadding = 'normal' }) =>
            SIZE_TO_PX[size] + CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[verticalPadding] * 2}px;
        `
      : null}

  flex: ${({ fluid, fixed }) => (fixed ? '0 0 auto' : fluid ? '1 auto' : '0 0 auto')};
  flex-shrink: ${({ shrink }) => shrink};
  flex-grow: ${({ grow }) => grow};
  align-self: ${({ alignSelf, fixed, fluid }) =>
    alignSelf ?? (fixed ? 'flex-start' : fluid ? 'stretch' : undefined)};

  border-radius: ${({ size, radiusSize, rounded, pill, circle }) =>
    rounded === false
      ? undefined
      : circle
      ? '9999px'
      : `${resolveRadius(size, radiusSize) * (pill ? PILL_RADIUS_MODIFIER : 1)}px`};

  background-color: ${({ minimal, color, theme, transparent, effect }) => {
    if (transparent) {
      return 'transparent';
    }

    if (minimal) {
      return css`
        ${rgba(getButtonMainColor(theme, color, effect), 0.2)}
      `;
    }

    return color;
  }};

  color: ${({ color, minimal, transparent, theme, effect, $backdrop }) => {
    const finalColor = getButtonMainColor(theme, color, effect);

    return getButtonTextColor({ minimal, transparent, color: finalColor, theme, $backdrop });
  }};

  ${InactiveIconScale};

  ${({ raised, flat, transparent }) => raised && flat && !transparent && RaisedElement}

  ${({ readOnly, animate, active, theme, color, effect }) => {
    if (readOnly) {
      return css`
        ${ReadOnlyElement};
      `;
    }

    if (active) {
      return undefined;
    }

    // The button pointed at and the button pressed look the same.
    const pointedLook = css`
      border-color: ${({ flat, theme, color }: IReqoreButtonStyle) =>
        flat ? undefined : changeLightness(getButtonMainColor(theme, color, effect), 0.25)};
      background-color: ${({ theme, color, minimal, transparent }: IReqoreButtonStyle) =>
        minimal || transparent
          ? rgba(
              changeLightness(getButtonMainColor(theme, color, effect), 0.1),
              transparent ? 0.2 : 0.4
            )
          : changeLightness(getButtonMainColor(theme, color), 0.05)};
      color: ${({
        theme,
        color,
        minimal,
        transparent,
        effect,
        $backdrop,
      }: IReqoreButtonStyle) => {
        const finalColor = getButtonMainColor(theme, color, effect);
        return minimal || transparent
          ? isAchromatic(finalColor)
            ? getReadableColorFrom(theme.originalMain)
            : saturate(1, tint(0.9, finalColor))
          : getReadableColorFrom(
              finalColor,
              undefined,
              undefined,
              undefined,
              $backdrop ?? theme.originalMain
            );
      }};
      ${animate
        ? css`
            cursor: pointer;

            ${StyledInActiveContent} {
              transform: translateY(150%);
              filter: blur(10px);
              opacity: 0;
            }

            ${StyledActiveContent} {
              transform: translateY(0px);
              filter: blur(0);
              opacity: 1;
            }
          `
        : undefined};
    `;

    return css`
      &:not(:disabled) {
        ${ScaleIconOnHover}

        cursor: pointer;
        transition: all 0.2s ease-out;

        /* While pressed, by a finger too. */
        &:active {
          outline: 3px solid ${changeLightness(getButtonMainColor(theme, color, effect), 0.25)};
          outline-offset: -3px;
          transition: none;
          ${pointedLook}
        }

        /* Under the pointer only where a pointer hovers: a finger's tap leaves \`:hover\` on the
           button it touched until the next tap elsewhere, and the ring and the fill stayed on a
           phone after the finger had gone, a button that read as still pressed. */
        @media ${reqoreMedia.hover} {
          &:hover:not(:active) {
            outline: 2px solid ${changeLightness(getButtonMainColor(theme, color, effect), 0.25)};
            transition: none;
          }

          &:hover {
            ${pointedLook}
          }
        }
      }
    `;
  }};

  ${({ active, flat, theme, color, effect, $backdrop }: IReqoreButtonStyle) => {
    if (active) {
      return css`
        cursor: pointer;
        background-color: ${changeLightness(getButtonMainColor(theme, color, effect), 0.1)};
        color: ${getReadableColor(
          {
            main: changeLightness(getButtonMainColor(theme, color, effect), 0.1),
            // a translucent fill (the muted intent) is read over the surface under the button
            originalMain: $backdrop ?? theme.originalMain,
          },
          undefined,
          undefined
        )};
        border-color: ${flat
          ? undefined
          : changeLightness(getButtonMainColor(theme, color, effect), 0.175)};

        &:active,
        &:focus {
          border-color: ${flat
            ? undefined
            : changeLightness(getButtonMainColor(theme, color, effect), 0.275)};
        }

        @media ${reqoreMedia.hover} {
          &:hover {
            border-color: ${flat
              ? undefined
              : changeLightness(getButtonMainColor(theme, color, effect), 0.275)};
          }
        }

        ${ActiveIconScale}
      `;
    }
  }};

  &:disabled {
    ${DisabledElement};
  }

  /* Never underlined by a link style, whatever element it is drawn as: an \`href\`, or a router's
     link given as \`as\`, drawn where the browser's own link style applies (in a popover, outside
     the layout). A line its effect asks for (\`underline\`, \`lineThrough\`) is drawn over the
     layout's reset of every link's (\`&&\`), which beat it there. */
  ${({ effect }) => {
    const decoration = getEffectTextDecoration(effect);

    return decoration
      ? css`
          && {
            text-decoration: ${decoration};
          }
        `
      : css`
          text-decoration: none;
        `;
  }}

  ${({ $isLink }) =>
    $isLink
      ? css`
          /* A link has no :disabled; a disabled one says so with aria-disabled. */
          &[aria-disabled='true'] {
            ${DisabledElement};
          }
        `
      : undefined}

  /* Where keyboard focus is, in the one ring every control draws (\`getFocusRingColor\`), and only
     for the keyboard (\`:focus-visible\`): a ring a shade off the button's colour settled at about
     1.4:1 on a near-black surface, and \`:focus\` drew it after every mouse click too. Inside the edge:
     a button sits flush in a clipping box often (a table cell, a field, a scrolling action group,
     a segmented control), and one drawn outside was cut away there. */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => getFocusRingColor(theme)};
    outline-offset: -2px;
    /* At once, not eased in over the button's 0.2s: a reader moving by keyboard sees where they
       are on the key press, and a capture taken during the fade caught a different shade each run. */
    transition: none;
  }

  .reqore-button-description {
    padding-top: ${({ size }) => PADDING_FROM_SIZE[size] / 2}px;
    /* A one-line description (descriptionEffect.noWrap) ellipsises at the button's edge:
       never wider than the button, and never shrunk by the button's column, which sliced a
       line with overflow: hidden in half vertically. */
    flex-shrink: 0;
    max-width: 100%;
    /* a word longer than the line (an identifier, a path) breaks at the edge instead of running
       past it; a one-line description still ellipsises */
    overflow-wrap: break-word;
    color: ${({ theme, color, minimal, transparent, $backdrop }) =>
      rgba(getButtonTextColor({ minimal, transparent, color, theme, $backdrop }), 0.7)};
  }

  /* An intent drawn as text (\`theme.buttons.intentLook\`) on an icon-only button: the ordinary
     button at rest, the intent's colour under the pointer and on keyboard focus. A labelled one
     carries the colour on its own style. */
  &&[data-intent-text='icon']:focus-visible {
    color: var(--reqore-button-intent-text);
  }
  @media ${reqoreMedia.hover} {
    &&[data-intent-text='icon']:not(:disabled):hover {
      color: var(--reqore-button-intent-text);
    }
  }

  /* An intent drawn as an outline (\`theme.buttons.intentLook\`): the intent at rest, labelled or
     icon-only — its readable colour on the words and icons and a border in it, the fill left
     ordinary. A flat button has no border to recolour, so it is drawn inside the edge and the
     button keeps its size beside its siblings. Under the pointer the border is the full colour. */
  &&[data-intent-text='outline'] {
    color: var(--reqore-button-intent-text);
    ${({ flat }) =>
      flat
        ? css`
            box-shadow: inset 0 0 0 1px
              color-mix(in srgb, var(--reqore-button-intent-text) 60%, transparent);
          `
        : css`
            border-color: color-mix(in srgb, var(--reqore-button-intent-text) 60%, transparent);
          `}
  }
  &&[data-intent-text='outline']:focus-visible {
    ${({ flat }) => outlineInFullColour(flat)}
  }
  @media ${reqoreMedia.hover} {
    &&[data-intent-text='outline']:not(:disabled):hover {
      ${({ flat }) => outlineInFullColour(flat)}
    }
  }

  /* An icon-only button whose intent is drawn as an outline: its icon in the intent's readable
     colour, and no box in any state (no border, no fill, no hover ring). A row of bins carrying
     \`intent='danger'\` is a row of red icons, not of red boxes; a labelled one keeps its outline.
     A labelled button that draws no surface (\`transparent\`, \`outline-text\`) and a menu's entry
     (\`.reqore-menu-item\`) are drawn the same way, their words and icon in the intent: a menu of
     Discard, Cancel and Delete, Reqore's own or a host's rows of transparent buttons, was a
     column of red boxes. The keyboard's focus ring is every control's, and stays. */
  &&[data-intent-text='outline-icon'],
  &&[data-intent-text='outline-icon']:active,
  &&[data-intent-text='outline-text'],
  &&[data-intent-text='outline-text']:active,
  &&.reqore-menu-item[data-intent-text='outline'],
  &&.reqore-menu-item[data-intent-text='outline']:active {
    ${NoSurface}
  }
  &&[data-intent-text='outline-icon']:not(:disabled):not(:focus-visible):active {
    outline: none;
  }
  @media ${reqoreMedia.hover} {
    &&[data-intent-text='outline-icon']:hover,
    &&[data-intent-text='outline-text']:hover,
    &&.reqore-menu-item[data-intent-text='outline']:hover {
      ${NoSurface}
    }
    &&[data-intent-text='outline-icon']:not(:disabled):not(:focus-visible):hover {
      outline: none;
    }
  }
  /* ...but a labelled one answers the pointer and the keyboard as its neighbours do: the same ring
     under the pointer, and a faint fill in its intent under the pointer, on keyboard focus and while
     pressed. With both switched off, a menu's Delete beside Clone was the one entry that did not
     light up when pointed at or arrowed to. */
  &&[data-intent-text='outline-text']:not(:disabled):focus-visible,
  &&[data-intent-text='outline-text']:not(:disabled):active,
  &&.reqore-menu-item[data-intent-text='outline']:not(:disabled):focus-visible,
  &&.reqore-menu-item[data-intent-text='outline']:not(:disabled):active {
    ${FaintIntentFill}
  }
  @media ${reqoreMedia.hover} {
    &&[data-intent-text='outline-text']:not(:disabled):hover,
    &&.reqore-menu-item[data-intent-text='outline']:not(:disabled):hover {
      ${FaintIntentFill}
    }
  }

  /* A finger's area past a small button (\`tapArea\`), under a coarse pointer only. */
  ${({ tapArea }) => TapArea(tapArea)}
`;

export const StyledButtonContent = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('wrap', 'verticalContentAlign'),
})`
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  min-width: ${({ size }) => ICON_FROM_SIZE[size]}px;
  flex: 1;
  flex-shrink: 0;

  ${({ wrap, description }) =>
    !wrap && !description
      ? css`
          max-height: ${({ size }) => SIZE_TO_PX[size]}px;
        `
      : null}

  /* Placed at the top or the bottom, the line of icon and words is as tall as it is, so the button's
     justify-content can move it: filling the button, it would centre them whatever that said. */
  ${({ verticalContentAlign }) =>
    verticalContentAlign === 'top' || verticalContentAlign === 'bottom'
      ? css`
          flex: 0 0 auto;
          height: auto;
        `
      : null}
`;

export interface IReqoreButtonBadgeProps extends IWithReqoreSize {
  color?: TReqoreEffectColor;
  theme?: IReqoreTheme;
  content?: TReqoreBadge | TReqoreBadge[];
  wrap?: boolean;
  wrapGroup?: boolean;
  compact?: boolean;
  active?: boolean;
  margin?: 'left' | 'none';
}

export const ButtonBadge = memo(
  ({
    wrapGroup,
    compact,
    active,
    margin = 'left',
    // Without a size the spacer before the badge computed `NaNpx`.
    size: badgeSize = 'normal',
    ...rest
  }: IReqoreButtonBadgeProps) => {
    const props = { ...rest, size: badgeSize };
    const renderTag = useCallback(
      ({ size, color, theme, content, key }: IReqoreButtonBadgeProps & { key: number }) => (
        <ReqoreTag
          key={key}
          size={getOneLessSize(size)}
          asBadge
          color={color}
          customTheme={theme}
          className='reqore-button-badge'
          labelAlign='center'
          minimal={!active && !(content as IReqoreTagProps)?.effect?.gradient}
          {...(typeof content === 'string' || typeof content === 'number'
            ? { label: content }
            : (content as IReqoreTagProps))}
        />
      ),
      // The tag is built from its arguments; only `active` comes from the closure.
      [active]
    );

    const content = useMemo(
      () => (Array.isArray(rest.content) ? rest.content : [rest.content]),
      [rest.content]
    );

    const leftBadges = useMemo(
      () =>
        content.filter(
          (badge) => typeof badge === 'string' || typeof badge === 'number' || !badge?.align
        ),
      [content]
    );

    const rightBadges = useMemo(
      () =>
        content.filter(
          (badge) =>
            typeof badge !== 'string' && typeof badge !== 'number' && badge?.align === 'right'
        ),
      [content]
    );

    const middleBadges = useMemo(
      () =>
        content.filter(
          (badge) =>
            typeof badge !== 'string' && typeof badge !== 'number' && badge?.align === 'center'
        ),
      [content]
    );

    const buildContent = useCallback((badge: TReqoreBadge) => {
      if (typeof badge === 'string' || typeof badge === 'number') {
        return { label: badge, align: undefined };
      }

      return { ...badge, align: undefined };
    }, []);

    return (
      <>
        {margin === 'left' && (
          <ReqoreSpacer
            width={props.wrap ? undefined : PADDING_FROM_SIZE[props.size] / (compact ? 2 : 1)}
            height={!props.wrap ? undefined : PADDING_FROM_SIZE[props.size] / 2}
          />
        )}
        {size(leftBadges) ? (
          <ReqoreTagGroup wrap={wrapGroup} align='left'>
            {leftBadges.map((badge, index) =>
              renderTag({ ...props, content: buildContent(badge), key: index })
            )}
          </ReqoreTagGroup>
        ) : null}
        {size(middleBadges) ? (
          <ReqoreTagGroup wrap={wrapGroup} fluid align='center'>
            {middleBadges.map((badge, index) =>
              renderTag({ ...props, content: buildContent(badge), key: index })
            )}
          </ReqoreTagGroup>
        ) : null}
        {size(rightBadges) ? (
          <ReqoreTagGroup wrap={wrapGroup} align='right'>
            {rightBadges.map((badge, index) =>
              renderTag({ ...props, content: buildContent(badge), key: index })
            )}
          </ReqoreTagGroup>
        ) : null}
      </>
    );
  }
);

/**
 * Primary Reqore button component that supports intents, icons, and badges.
 */
const ReqoreButton = memo(
  forwardRef<HTMLButtonElement, IReqoreButtonProps>(
    (
      {
        icon,
        size = 'normal',
        minimal,
        transparent,
        children,
        tooltip,
        className,
        fluid,
        fixed,
        alignSelf,
        verticalContentAlign,
        intent,
        active,
        flat,
        rightIcon,
        customTheme,
        inheritCustomTheme,
        wrap,
        readOnly,
        badge,
        indicator,
        description,
        badgeBesideLabel,
        descriptionUnderLabel,
        leading,
        maxWidth,
        textAlign: textAlignProp,
        effect,
        labelEffect,
        descriptionEffect,
        leftIconColor,
        rightIconColor,
        iconColor,
        iconsAlign: iconsAlignProp,
        leftIconProps,
        rightIconProps,
        label,
        compact,
        square,
        as,
        animated,
        loading,
        shortcut,
        shortcutHint,
        loadingIconType,
        href,
        type,
        ...rest
      }: IReqoreButtonProps,
      ref
    ) => {
      const animations = useReqoreProperty('animations');
      const shortcutHintsEnabled = useReqoreProperty('shortcutHints');
      /* `theme.buttons.intentLook`: an intent the theme draws as TEXT is not a fill. The button is
         then the ordinary button (no intent below this point) and the intent is its foreground. */
      const baseTheme = useReqoreTheme(
        'main',
        customTheme,
        undefined,
        undefined,
        inheritCustomTheme
      );
      const intentLook = intent ? baseTheme.buttons?.intentLook?.[intent] : undefined;
      const intentAsOutline = intentLook === 'outline';
      const intentAsText = intentLook === 'text' || intentAsOutline;
      const fillIntent = intentAsText ? undefined : intent;
      /* An icon-only button whose intent is an outline is its icon in the intent: no surface. */
      const intentOnIconOnly = intentAsOutline && !(label || children);
      const theme = useReqoreTheme(
        'main',
        customTheme,
        fillIntent,
        undefined,
        inheritCustomTheme
      );
      const fixedEffect = useReqoreEffect('buttons', theme, effect);
      const { targetRef, setRef } = useCombinedRefs(ref);

      // Square chips have no horizontal padding, so the content would
      // stick to the left edge if we kept `textAlign`'s usual `'left'`
      // default. Default `textAlign` and `iconsAlign` to `'center'` for
      // square buttons so text + icons sit in the middle of the chip.
      // Consumer can still override both explicitly.
      const textAlign = textAlignProp ?? (square ? 'center' : 'left');
      const iconsAlign = iconsAlignProp ?? (square ? 'center' : undefined);

      const shortcutEnabled = !!shortcut && !rest.disabled && !readOnly && !loading;

      useHotkeys(
        shortcut ?? [],
        (event) => {
          event.preventDefault();
          (targetRef.current as HTMLButtonElement)?.click();
        },
        {
          enabled: shortcutEnabled,
          enableOnFormTags: shortcut ? shortcutHasModifier(shortcut) : false,
          preventDefault: true,
        },
        [shortcut, shortcutEnabled]
      );

      const showShortcutHint =
        !!shortcut && shortcutHint !== false && shortcutHintsEnabled !== false;

      // An `href` makes the button a link, unless the caller picked the element themselves
      // (`as`). A link has no `disabled` and no form `type`: a disabled one keeps no `href`
      // to follow and says so with `aria-disabled` instead.
      const element = as || (href !== undefined ? 'a' : 'button');
      const isLink = element === 'a';
      const elementProps = useMemo(
        () =>
          isLink
            ? {
                href: rest.disabled ? undefined : href,
                disabled: undefined,
                'aria-disabled': rest.disabled || undefined,
                $isLink: true,
              }
            : // Only the keys that were given: a custom `as` (a router link, say) that derives
              // its own `href` must not receive an injected `href={undefined}`.
              {
                ...(href !== undefined ? { href } : {}),
                ...(type !== undefined ? { type } : {}),
              },
        [isLink, href, type, rest.disabled]
      );

      // If color or intent was specified, set the color. Otherwise a button takes
      // `theme.buttons.main` when the theme names one (and the button's surface is not
      // customised — a customTheme main, given or inherited, moves `main` off
      // `originalMain`), else `main` a step lighter.
      const customColor = useMemo(() => {
        if (fillIntent) {
          return theme.main;
        }

        const themedButtons =
          theme.buttons?.main && (!theme.originalMain || theme.main === theme.originalMain)
            ? getColorFromMaybeString(theme, theme.buttons.main)
            : undefined;

        return themedButtons ?? changeLightness(theme.main, 0.07);
      }, [fillIntent, theme]);
      // The intent as words: its colour, moved until it reads on this button.
      const intentTextColor = useMemo(
        () =>
          intentAsText
            ? getReadableAccentColor(
                getColorFromMaybeString(baseTheme, intent) as TReqoreMultiTypeColor,
                customColor as TReqoreMultiTypeColor
              )
            : undefined,
        [intentAsText, baseTheme, intent, customColor]
      );
      const _flat = minimal ? flat : flat === true;
      const _children = useMemo(() => label || children, [label, children]);
      /* An icon alone names nothing: a button with no label of its own and no `aria-label` was read as
         "button", and a test that finds buttons by name found nothing to test. Its tooltip, when
         that is a string, is the words it would say, so it names it. A tooltip that is a node or an object is
         left to the caller, and a button that has a label, or is named already, is not named twice. */
      const tooltipName =
        !_children &&
        !rest['aria-label'] &&
        !rest['aria-labelledby'] &&
        typeof tooltip === 'string' &&
        tooltip.trim()
          ? tooltip
          : undefined;
      const _compact = compact ?? theme.buttons?.compact ?? !children;
      const hasLeftIcon = icon || leftIconProps?.image;
      const hasRightIcon = rightIcon || rightIconProps?.image;
      const hasLeading = leading !== undefined && leading !== null && leading !== false;
      /* The leading node is on the label's first line, where the label may take more than one. */
      const leadingOnFirstLine = !!(hasLeading && wrap && _children);
      const hasBadge = !!badge || badge === 0;
      /* The badge flows after a wrapping label's last word (badgeBesideLabel). */
      const badgeInLine = !!(wrap && badgeBesideLabel && hasBadge);
      /* The description starts where the label does (descriptionUnderLabel): a left-aligned label,
         after the icon at the left edge. */
      const descriptionAtLabel =
        (descriptionUnderLabel ?? hasLeading) && textAlign === 'left' && iconsAlign !== 'center';

      const hasRightAlignedBadge = useMemo(() => {
        if (Array.isArray(badge)) {
          return badge.some(
            (badge) =>
              typeof badge !== 'string' && typeof badge !== 'number' && badge?.align === 'right'
          );
        }

        return typeof badge !== 'string' && typeof badge !== 'number' && badge?.align === 'right';
      }, [badge]);

      const animate = animated === true || (animations.buttons && animated !== false);
      const leftIcon: IReqoreIconName = loading
        ? `Loader${loadingIconType || ''}Line`
        : icon || leftIconProps?.icon;
      const memoEffect = useMemo(
        () => ({
          interactive: !readOnly && !rest.disabled,
          ...fixedEffect,
          gradient: fillIntent ? undefined : fixedEffect?.gradient,
        }),
        [fixedEffect, fillIntent, readOnly, rest.disabled]
      );

      /* The surface the badges sit on, and the words drawn on it: a minimal badge reads there (see
         ReqoreSurfaceContext). A button whose colour lets what is behind it show (`muted`) is laid
         over the surface it sits on, when one is known, or the page's. A minimal or transparent
         button, or a gradient, is no one colour. */
      const outerSurface = useContext(ReqoreSurfaceContext);
      const backdrop = useContext(ReqoreBackdropContext);
      const badgeSurface = useMemo<IReqoreSurface | null>(() => {
        if (minimal || transparent || intentOnIconOnly || memoEffect.gradient) {
          return null;
        }

        const { alpha = 1 } = parseToRgb(customColor) as { alpha?: number };

        return {
          surface:
            alpha < 1
              ? mix(
                  alpha,
                  getOpaqueColor(customColor),
                  outerSurface?.surface ?? backdrop ?? getMainBackgroundColor(baseTheme)
                )
              : customColor,
          words:
            intentTextColor && _children && !intentAsOutline
              ? intentTextColor
              : getReadableColorFrom(customColor, true),
        };
      }, [
        minimal,
        transparent,
        intentOnIconOnly,
        memoEffect.gradient,
        customColor,
        outerSurface,
        backdrop,
        baseTheme,
        intentTextColor,
        _children,
        intentAsOutline,
      ]);

      const indicatorConfig = useMemo(() => {
        if (!indicator) {
          return undefined;
        }

        const config: IReqoreButtonIndicatorProps = indicator === true ? {} : indicator;
        const diameter = INDICATOR_SIZE_TO_PX[size];

        return {
          color: config.color ?? theme.intents?.[config.intent ?? 'danger'] ?? theme.intents?.danger,
          diameter,
          offset: Math.round(diameter * 0.6),
          position: config.position ?? 'top-right',
          pulse: config.pulse ?? false,
        };
      }, [indicator, size, theme.intents]);

      const descriptionText = description ? (
        <ReqoreTextEffect
          className='reqore-button-description'
          effect={{
            textSize: getOneLessSize(size),
            weight: 'light',
            textAlign,
            ...descriptionEffect,
          }}
        >
          {description}
        </ReqoreTextEffect>
      ) : null;

      /* What it holds on the label's lines, the description left out. */
      const line = (
        <>
          {hasLeading ? (
            <>
              <StyledButtonLeading
                className='reqore-button-leading'
                $overhang={
                  leadingOnFirstLine
                    ? CONTROL_VERTICAL_PADDING_FROM_SIZE[size] +
                      CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE[rest.verticalPadding ?? 'normal']
                    : undefined
                }
              >
                {leadingOnFirstLine ? <LabelLine labelEffect={labelEffect} /> : null}
                {leading}
              </StyledButtonLeading>
              {hasLeftIcon || _children || hasRightIcon ? (
                <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} />
              ) : null}
            </>
          ) : null}
          {hasLeftIcon ? (
            <>
              <ReqoreIcon
                size={size}
                color={leftIconColor || iconColor}
                compact
                effect={{
                  opacity: CONTROL_ICON_OPACITY,
                }}
                {...leftIconProps}
                style={
                  textAlign !== 'left' || iconsAlign === 'center' || !_children
                    ? {
                        marginRight: iconsAlign !== 'center' || !_children ? 'auto' : undefined,
                        marginLeft: iconsAlign === 'center' || !_children ? 'auto' : undefined,
                      }
                    : undefined
                }
                animation={loading ? 'spin' : leftIconProps?.animation}
                icon={leftIcon}
              />
              {_children || hasRightIcon ? (
                <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} />
              ) : null}
            </>
          ) : _children && !(hasLeading && textAlign === 'left') ? (
            <ReqoreHorizontalSpacer
              width={1}
              style={textAlign !== 'left' ? { marginRight: 'auto' } : undefined}
            />
          ) : null}
          {_children && (
            <StyledAnimatedTextWrapper
              textAlign={textAlign}
              $badgeInLine={badgeInLine}
              $besideLeading={leadingOnFirstLine}
              style={
                textAlign === 'center' && iconsAlign !== 'center' ? { margin: 'auto' } : undefined
              }
            >
              {!animate && (
                <StyledContent
                  wrap={wrap}
                  inline={badgeInLine}
                  effect={labelEffect}
                  className='reqore-button-text-content'
                  {...REQORE_MARQUEE_TEXT}
                >
                  {_children}
                </StyledContent>
              )}
              {animate && (
                <StyledActiveContent
                  wrap={wrap}
                  effect={labelEffect}
                  className='reqore-button-text-content reqore-animated reqore-active'
                  {...REQORE_MARQUEE_TEXT}
                >
                  {_children}
                </StyledActiveContent>
              )}
              {animate && (
                <StyledInActiveContent
                  wrap={wrap}
                  effect={labelEffect}
                  className='reqore-button-text-content reqore-animated reqore-inactive'
                  {...REQORE_MARQUEE_TEXT}
                  aria-hidden='true'
                >
                  {_children}
                </StyledInActiveContent>
              )}
              {animate && (
                <StyledInvisibleContent
                  wrap={wrap}
                  inline={badgeInLine}
                  effect={labelEffect}
                  className='reqore-button-text-content reqore-animated reqore-invisible'
                  aria-hidden='true'
                >
                  {_children}
                </StyledInvisibleContent>
              )}
              {hasBadge && wrap ? (
                <ReqoreSurfaceContext.Provider value={badgeSurface}>
                  {badgeInLine ? (
                    <>
                      <StyledBadgeGap
                        $width={PADDING_FROM_SIZE[size] / (_compact ? 2 : 1)}
                        aria-hidden='true'
                      />
                      <StyledBadgeBesideLabel className='reqore-button-badge-beside-label'>
                        <ButtonBadge
                          content={badge}
                          size={size}
                          margin='none'
                          wrapGroup={false}
                          active={active}
                        />
                      </StyledBadgeBesideLabel>
                    </>
                  ) : (
                    <ButtonBadge content={badge} size={size} wrap active={active} />
                  )}
                </ReqoreSurfaceContext.Provider>
              ) : null}
            </StyledAnimatedTextWrapper>
          )}
          {hasBadge && !wrap ? (
            <ReqoreSurfaceContext.Provider value={badgeSurface}>
              <ButtonBadge
                content={badge}
                size={size}
                compact={_compact}
                wrapGroup={false}
                wrap={false}
                active={active}
              />
            </ReqoreSurfaceContext.Provider>
          ) : null}
          {!hasRightIcon ? (
            _children ? (
              <ReqoreHorizontalSpacer
                width={1}
                style={
                  textAlign !== 'right' && !hasRightAlignedBadge
                    ? { marginLeft: 'auto' }
                    : undefined
                }
              />
            ) : null
          ) : (
            <>
              {_children || badge ? <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} /> : null}
              <ReqoreIcon
                icon={rightIcon}
                size={size}
                color={rightIconColor || iconColor}
                effect={{
                  opacity: CONTROL_ICON_OPACITY,
                }}
                {...rightIconProps}
                style={
                  textAlign !== 'right' || iconsAlign === 'center'
                    ? {
                        marginLeft:
                          !hasRightAlignedBadge && (iconsAlign !== 'center' || !_children)
                            ? 'auto'
                            : undefined,
                        marginRight:
                          iconsAlign === 'center' || (textAlign === 'center' && !_children)
                            ? 'auto'
                            : undefined,
                      }
                    : undefined
                }
              />
            </>
          )}
          {showShortcutHint ? (
            <>
              <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} />
              <ReqoreKeyboardShortcut shortcut={shortcut} size={size} compact={_compact} />
            </>
          ) : null}
        </>
      );

      return (
        <ReqoreTooltipComponent
          {...{
            ...rest,
            ...tapAreaMark(rest.tapArea),
            ...(tooltipName ? { 'aria-label': tooltipName } : {}),
            /* An intent drawn as text: a labelled button's words and icons are in it; an icon-only
               button is the ordinary button and takes it under the pointer (see StyledButton). A
               caller's own `style` still wins. */
            ...(intentTextColor
              ? {
                  /* A labelled button that draws no surface (`transparent`: a menu's row, a text
                     action) has no box for the outline to edge: its words and icon are the intent. */
                  'data-intent-text': intentAsOutline
                    ? _children
                      ? transparent
                        ? 'outline-text'
                        : 'outline'
                      : 'outline-icon'
                    : _children
                      ? 'label'
                      : 'icon',
                  style: {
                    ...(_children && !intentAsOutline ? { color: intentTextColor } : {}),
                    '--reqore-button-intent-text': intentTextColor,
                    ...rest.style,
                  },
                }
              : {}),
            effect: memoEffect,
            // The caller's tab stop wins — a grid or a diagram keeps one of its
            // buttons in the tab order and moves it — except that a disabled
            // button is never one.
            tabIndex: rest.disabled ? -1 : (rest.tabIndex ?? 0),
            ...elementProps,
            as: element,
            theme,
            fluid,
            fixed,
            alignSelf,
            verticalContentAlign,
            maxWidth,
            minimal,
            transparent: transparent || intentOnIconOnly,
            size,
            intent: fillIntent,
            color: customColor,
            $backdrop: backdrop,
            animate,
            flat: _flat,
            active,
            readOnly: readOnly || loading,
            wrap,
            description,
            className: `${className || ''} reqore-control reqore-button`,
            compact: _compact,
            square,
            tooltip,
            // The label lives in two copies that swap on hover; hovering anywhere
            // on the button scrolls a clipped label in both (see useMarqueeOnHover).
            ...REQORE_MARQUEE_HOST,
          }}
          Component={StyledButton}
          ref={setRef}
        >
          <StyledButtonContent
            size={size}
            wrap={wrap}
            description={description}
            flat={_flat}
            verticalContentAlign={verticalContentAlign}
          >
            {leadingOnFirstLine ? (
              <>
                <LeadingRoom height>{leading}</LeadingRoom>
                <StyledLedLine>{line}</StyledLedLine>
              </>
            ) : (
              line
            )}
          </StyledButtonContent>

          {description && descriptionAtLabel ? (
            <StyledDescriptionUnderLabel className='reqore-button-description-row'>
              {hasLeading ? (
                <>
                  <LeadingRoom>{leading}</LeadingRoom>
                  {hasLeftIcon || _children || hasRightIcon ? (
                    <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} />
                  ) : null}
                </>
              ) : null}
              {hasLeftIcon ? (
                <>
                  {/* The icon's room, drawn as the icon is but unseen and no taller than nothing. */}
                  <ReqoreIcon
                    size={size}
                    compact
                    {...leftIconProps}
                    icon={leftIcon}
                    style={{ visibility: 'hidden', height: 0 }}
                  />
                  {_children || hasRightIcon ? (
                    <ReqoreSpacer width={PADDING_FROM_SIZE[size] / 2} />
                  ) : null}
                </>
              ) : hasLeading ? null : (
                <ReqoreHorizontalSpacer width={1} />
              )}
              {descriptionText}
            </StyledDescriptionUnderLabel>
          ) : (
            description && descriptionText
          )}

          {indicatorConfig && (
            <StyledButtonIndicator
              className='reqore-button-indicator'
              $color={indicatorConfig.color}
              $diameter={indicatorConfig.diameter}
              $offset={indicatorConfig.offset}
              $position={indicatorConfig.position}
              $pulse={indicatorConfig.pulse}
              aria-hidden='true'
            />
          )}
        </ReqoreTooltipComponent>
      );
    }
  )
);

export default ReqoreButton;
