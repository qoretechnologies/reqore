import { cloneDeep, merge, reduce, size } from 'lodash';
import {
  darken,
  getContrast,
  getLuminance,
  lighten,
  mix,
  readableColor,
  rgba,
  transparentize,
} from 'polished';
import {
  IReqoreEffect,
  TReqoreEffectColor,
  TReqoreEffectColorList,
  TReqoreEffectGradientColors,
  TReqoreEffectGradientColorsObject,
  TReqoreHexColor,
  TReqoreMultiTypeColor,
  TReqoreRgbaColor,
} from '../components/Effect';
import { Colors } from '../constants/colors';
import { DEFAULT_INTENTS, IReqorePanelTheme, IReqoreTheme, TReqoreIntent } from '../constants/theme';

export const getReadableColor: (
  theme: Partial<IReqoreTheme>,
  ifLight?: TReqoreHexColor,
  ifDark?: TReqoreHexColor,
  dimmed?: boolean,
  fallback?: TReqoreHexColor
) => TReqoreHexColor = (theme, ifLight, ifDark, dimmed, fallback) => {
  if (theme.text?.color) {
    return theme.text.dim
      ? dimmed
        ? changeDarkness(theme.text.color, 0.05)
        : theme.text.color
      : theme.text.color;
  }

  const shouldDim = theme.text?.dim && dimmed;
  const from = fallback || theme.main!;

  // a translucent main (an intent such as muted) is read as it is drawn, over the surface under it
  return getReadableColorFrom(from, shouldDim, ifLight, ifDark, theme.originalMain);
};

/**
 * The words for a surface that paints its theme's main through polished's `rgba(colour, opacity)`,
 * as a panel, an accordion, a statistic's tile and a row do. `rgba` puts `opacity` in place of the
 * colour's own alpha, so a translucent main (the muted intent's, or a host's `customTheme`) is
 * painted opaque, and its words are read from it as it is painted. `getReadableColor` reads a
 * translucent main as it shows over the page, which is right where the main is painted as it is
 * (a button, a tag) and where the surface paints nothing (`painted` false: a transparent row, an
 * opacity of 0). Read that way on a painted surface, a muted empty state drew light words on the
 * near-white tile it paints on a dark theme (1.03:1). An opaque main reads the same either way.
 */
export const getReadableColorOnFill = (
  theme: Partial<IReqoreTheme>,
  dimmed?: boolean,
  painted: boolean = true
): TReqoreHexColor =>
  getReadableColor(
    painted ? { ...theme, originalMain: undefined } : theme,
    undefined,
    undefined,
    dimmed
  );

/**
 * `color` as it is drawn over `backdrop`: a translucent colour (Reqore's muted intent is `#44444450`)
 * mixed with what shows through it, as one opaque colour. Read without what shows through it, a light
 * surface's muted button drew white words on what was drawn light grey (1.4:1). An opaque colour is
 * itself, and so is one either side does not give as a hex or `rgba()` (a name, an `rgb()`).
 */
export const getColorOver = (
  color: TReqoreMultiTypeColor,
  backdrop: TReqoreMultiTypeColor
): TReqoreMultiTypeColor => {
  const top = getRGBAFromHex(color);
  const under = getRGBAFromHex(backdrop);
  const read = [top.r, top.g, top.b, top.a, under.r, under.g, under.b].every(Number.isFinite);

  if (!read || top.a >= 1) {
    return color;
  }

  const channel = (over: number, below: number) =>
    Math.round(over * top.a + below * (1 - top.a))
      .toString(16)
      .padStart(2, '0');

  return `#${channel(top.r, under.r)}${channel(top.g, under.g)}${channel(top.b, under.b)}` as TReqoreHexColor;
};

/**
 * Light or dark words for `from`. A translucent `from` is judged as it is drawn over `over` (the surface under it,
 * `getColorOver`), where that is given; alone, by its hue.
 */
export const getReadableColorFrom = (
  from: TReqoreHexColor,
  dim?: boolean,
  ifLight?: TReqoreHexColor,
  ifDark?: TReqoreHexColor,
  over?: TReqoreMultiTypeColor
): TReqoreHexColor => {
  const returnIfLight = ifLight || lighten(dim ? 0.05 : 0, Colors.DARK);
  const returnIfDark = ifDark || darken(dim ? 0.05 : 0, Colors.LIGHT);
  const fixedColor = hexAToRGBA(over ? getColorOver(from, over) : from);

  return readableColor(fixedColor, returnIfLight, returnIfDark, false) as TReqoreHexColor;
};

/** How far apart a colour's channels may be and still count as a grey. A neutral with a faint
 *  bias (`#141417`, `#2d2d33`) is a grey to the eye; treated as a colour, it was tinted 80% and
 *  fully saturated for minimal-button text, which turned near-black surfaces' labels lavender. */
const ACHROMATIC_CHROMA = 6;

export const isAchromatic = (color: TReqoreMultiTypeColor): boolean => {
  const { r, g, b } = getRGBAFromHex(color);

  return Math.max(r, g, b) - Math.min(r, g, b) <= ACHROMATIC_CHROMA;
};

export const percentToHexAlpha = (p: number) => {
  const percent = Math.max(0, Math.min(100, p)); // bound percent from 0 to 100
  const intValue = Math.round((percent / 100) * 255); // map percent to nearest integer (0 - 255)
  const hexValue = intValue.toString(16); // get hexadecimal representation

  return hexValue.padStart(2, '0').toUpperCase(); // format with leading 0 and upper case characters
};

export const getRGBAFromHex = (
  color: TReqoreMultiTypeColor
): { r: number; g: number; b: number; a: number } => {
  let hexColor = color as TReqoreHexColor;
  // If this is already an rgba color, we need to convert it to hex
  if (color.startsWith('rgba')) {
    hexColor = RGBAToHexA(color);
  }

  const colorWithAlpha = hexColor.length === 4 ? hexColor + hexColor.slice(1, 4) : hexColor;

  const r = parseInt(colorWithAlpha.slice(1, 3), 16);
  const g = parseInt(colorWithAlpha.slice(3, 5), 16);
  const b = parseInt(colorWithAlpha.slice(5, 7), 16);
  const a = parseInt(colorWithAlpha.slice(7, 9) || 'ff', 16) / 255;

  return { r, g, b, a };
};

export const hexAToRGBA = (hex: TReqoreMultiTypeColor): TReqoreRgbaColor => {
  // Check if this color is already in rgba format
  if (hex.startsWith('rgb')) {
    return hex as TReqoreRgbaColor;
  }

  const { r, g, b, a } = getRGBAFromHex(hex as TReqoreHexColor);

  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
};

export const RGBAToHexA = (rgba, forceRemoveAlpha = false): TReqoreHexColor => {
  if (isValidSixCharHex(rgba)) {
    return rgba as TReqoreHexColor;
  }

  return ('#' +
    rgba
      .replace(/^rgba?\(|\s+|\)$/g, '') // Get's rgba / rgb string values
      .split(',') // splits them at ","
      .filter((_string, index) => !forceRemoveAlpha || index !== 3)
      .map((string) => parseFloat(string)) // Converts them to numbers
      .map((number, index) => (index === 3 ? Math.round(number * 255) : number)) // Converts alpha to 255 number
      .map((number) => number.toString(16)) // Converts numbers to hex
      .map((string) => (string.length === 1 ? '0' + string : string)) // Adds 0 when length of one number is 1
      .join('')) as TReqoreHexColor; // Puts the array to togehter to a string
};

export const shouldDarken = (mainColor: TReqoreMultiTypeColor): boolean => {
  return getLuminance(hexAToRGBA(mainColor)) > 0.2;
};

export const getMainColor: (theme: IReqoreTheme, component: string) => TReqoreHexColor = (
  theme,
  component
) => theme[component]?.main || theme.main;

//export const changeBasedOnContrast = (color: string, lightness?: number): string =>

export const changeLightness = (color: TReqoreHexColor, lightness?: number): TReqoreHexColor => {
  const fixedColor = hexAToRGBA(color);

  return lightness
    ? shouldDarken(fixedColor)
      ? (darken(lightness, fixedColor) as TReqoreHexColor)
      : (lighten(lightness, fixedColor) as TReqoreHexColor)
    : color;
};

export const changeDarkness = (color: TReqoreHexColor, lightness?: number): TReqoreHexColor => {
  const fixedColor = hexAToRGBA(color);

  return lightness
    ? shouldDarken(fixedColor)
      ? (lighten(lightness, fixedColor) as TReqoreHexColor)
      : (darken(lightness, fixedColor) as TReqoreHexColor)
    : color;
};

/**
 * The colour without its alpha channel, as a six-digit hex: `#e6e6e630` → `#e6e6e6`,
 * `rgba(10, 102, 64, 0.5)` → `#0a6640`. For colour maths that needs the hue a colour
 * is drawn in rather than how faintly it is drawn (Reqore's muted intent, for one, is
 * an eight-digit hex).
 */
export const getOpaqueColor = (color: TReqoreMultiTypeColor): TReqoreHexColor => {
  const { r, g, b } = getRGBAFromHex(color);
  const toHex = (value: number) => value.toString(16).padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}` as TReqoreHexColor;
};

/**
 * `color`, pushed lighter (on a dark background) or darker (on a light one) until it
 * reads as TEXT on `background` — the WCAG contrast ratio reaches `minContrast`.
 *
 * Unlike `getReadableColorFrom`, which answers black or white, this keeps the hue: a
 * green stays green, only a shade that can be read. It is what an outlined or
 * text-only status label needs, where the colour itself has to carry the text. A
 * colour that already reads is returned unchanged; one that cannot reach the ratio
 * ends at white or black, which always can.
 */
export const getReadableAccentColor = (
  color: TReqoreMultiTypeColor,
  background: TReqoreMultiTypeColor,
  minContrast: number = 4.5
): TReqoreHexColor => {
  const surface = getOpaqueColor(background);
  const onLight = shouldDarken(surface);
  let accent: TReqoreHexColor = getOpaqueColor(color);

  // 25 steps of 4% lightness cover the whole range, so the loop always ends.
  for (let step = 0; step < 25 && getContrast(accent, surface) < minContrast; step++) {
    accent = (onLight ? darken(0.04, accent) : lighten(0.04, accent)) as TReqoreHexColor;
  }

  return accent;
};

export const getColorByBgColor = (bgColor) => {
  if (!bgColor) {
    return '';
  }
  return parseInt(bgColor.replace('#', ''), 16) > 0xffffff / 2 ? '#000000' : '#ffffff';
};

export const isValidSixCharHex = (hex: string): boolean => {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}|[A-Fa-f0-9]{8})$/.test(hex);
};

export const buildTheme = (theme: IReqoreTheme): IReqoreTheme => {
  const newTheme: IReqoreTheme = cloneDeep(theme);

  // Check if the main color is a valid hex color
  if (!isValidSixCharHex(newTheme.main)) {
    newTheme.main = '#333333';
  }

  // Add the original theme main color to the theme
  newTheme.originalMain = newTheme.main;

  // Build the muted intent
  const readableColor = getReadableColorFrom(newTheme.main, true);
  newTheme.intents.muted = `${readableColor}30`;

  if (!newTheme.notifications?.info) {
    newTheme.notifications.info = newTheme.intents.info || DEFAULT_INTENTS.info;
  }

  if (!newTheme.notifications?.success) {
    newTheme.notifications.success = newTheme.intents.success || DEFAULT_INTENTS.success;
  }

  if (!newTheme.notifications?.pending) {
    newTheme.notifications.pending = newTheme.intents.pending || DEFAULT_INTENTS.pending;
  }

  if (!newTheme.notifications?.warning) {
    newTheme.notifications.warning = newTheme.intents.warning || DEFAULT_INTENTS.warning;
  }

  if (!newTheme.notifications?.danger) {
    newTheme.notifications.danger = newTheme.intents.danger || DEFAULT_INTENTS.danger;
  }

  if (!newTheme.notifications?.muted) {
    newTheme.notifications.muted = newTheme.intents.muted || `${DEFAULT_INTENTS.muted}30`;
  }

  return newTheme;
};

export const mergeThemes = (element: string, theme: IReqoreTheme, customTheme: any) => {
  const clonedTheme = cloneDeep(theme);

  if (!customTheme) {
    return clonedTheme;
  }

  // A custom theme's text sizes are the theme's for what it holds, as its colours are; the sizes
  // it leaves out keep the theme's.
  if (element === 'main') {
    merge(clonedTheme, {
      main: customTheme.main,
      originalMain: clonedTheme.main,
      text: customTheme.text,
      typeScale: customTheme.typeScale,
    });
  } else {
    merge(clonedTheme, {
      [element]: customTheme,
      text: customTheme.text,
      typeScale: customTheme.typeScale,
    });
  }

  return clonedTheme;
};

export const getNotificationIntent = (theme: IReqoreTheme, intent?: TReqoreIntent) => {
  if (intent) {
    return theme.notifications[intent];
  }

  return changeLightness(theme.main, 0.1);
};

export const getMainBackgroundColor = (theme: IReqoreTheme): TReqoreHexColor =>
  changeLightness(theme.main, 0.02);

/**
 * The `theme.panel` surface and hairline — for a component whose own surface is NOT customised.
 * A `customTheme` with a `main`, an intent, or an inherited custom theme moves `theme.main` away
 * from `theme.originalMain` (see `mergeThemes`); such a component keeps its derived colours.
 */
export const getThemePanelSurface = (theme: IReqoreTheme): IReqorePanelTheme | undefined =>
  theme.panel && (!theme.originalMain || theme.main === theme.originalMain)
    ? theme.panel
    : undefined;

/** The surface a panel or panel-like container paints: `theme.panel.main`, or derived from `main`. */
export const getPanelBackgroundColor = (theme: IReqoreTheme): TReqoreHexColor =>
  getThemePanelSurface(theme)?.main ?? changeDarkness(getMainBackgroundColor(theme), 0.03);

/** The neutral 1px edge of a panel or panel-like container: `theme.panel.border`, or derived. */
/**
 * The keyboard focus ring, the one colour every control draws it in: the readable text colour at
 * 0.7, so it stands at least 3:1 against the theme's surfaces (WCAG 1.4.11) on a dark theme and a
 * light one alike. Rings drawn a shade off the surface (`changeLightness(main, 0.1-0.25)`) settled
 * at about 1.4:1 on a near-black surface: a reader who paused could not see where focus was.
 */
export const getFocusRingColor = (theme: IReqoreTheme): string =>
  rgba(getReadableColor(theme, undefined, undefined, true, theme.originalMain), 0.7);

export const getPanelHairlineColor = (theme: IReqoreTheme): TReqoreHexColor =>
  getThemePanelSurface(theme)?.border ?? changeLightness(getMainBackgroundColor(theme), 0.08);

export const getColorFromMaybeString = (
  theme: IReqoreTheme,
  color: TReqoreEffectColor
): TReqoreHexColor => {
  if (!color) {
    return undefined;
  }

  if (color.startsWith('rgba')) {
    return RGBAToHexA(color);
  }

  const [providedColor, shading, multiplier = 1, alpha = 1]: TReqoreEffectColorList = color.split(
    ':'
  ) as TReqoreEffectColorList;

  if (providedColor === 'transparent') {
    return theme.originalMain;
  }

  // First we need to get the actual color
  let _color: TReqoreHexColor;

  if (!providedColor || providedColor === 'main') {
    _color = theme.main;
  }

  if (theme.intents[providedColor]) {
    _color = theme.intents[providedColor];
  }

  if (isValidSixCharHex(providedColor)) {
    _color = providedColor as TReqoreHexColor;
  }

  if (shading) {
    if (shading === 'lighten') {
      _color = lighten(0.033 * multiplier, _color) as TReqoreHexColor;
    } else if (shading === 'darken') {
      _color = darken(0.033 * multiplier, _color) as TReqoreHexColor;
    }
  }

  if (_color && _color.length === 7 && alpha < 1) {
    _color = RGBAToHexA(transparentize(1 - alpha, _color));
  }

  return _color;
};

export const createEffectGradient = (
  theme: IReqoreTheme,
  colors: TReqoreEffectGradientColors,
  lighten: number = 0,
  minimal?: boolean,
  active?: boolean,
  transparent?: boolean
): string => {
  let _colors: TReqoreEffectGradientColorsObject;
  // Check if the colors are valid
  if (!colors) {
    throw new Error('You need to provide colors');
  }

  if (typeof colors === 'string') {
    _colors = buildGradientColorsFromString(theme, colors);
  } else {
    _colors = colors;
  }

  return reduce(
    _colors,
    (colorsString, color, percentage) => {
      return `${colorsString}, ${
        transparent
          ? active
            ? theme.originalMain
            : changeLightness(theme.originalMain, lighten)
          : minimal
          ? rgba(changeLightness(getColorFromMaybeString(theme, color), lighten), 0.25)
          : changeLightness(getColorFromMaybeString(theme, color), lighten)
      } ${percentage}%`;
    },
    ''
  );
};

export const buildGradientColorsFromString = (
  theme: IReqoreTheme,
  colorString: TReqoreEffectColor
): TReqoreEffectGradientColorsObject => {
  if (!colorString) {
    throw new Error('You need to provide a color or intent');
  }

  const finalColor: TReqoreHexColor = getColorFromMaybeString(theme, colorString);
  const colorFrom: TReqoreHexColor = getColorFromMaybeString(theme, `${finalColor}:lighten:5:1`);
  const colorTo: TReqoreHexColor = getColorFromMaybeString(theme, `${finalColor}:darken:5:1`);

  return {
    0: colorFrom,
    100: colorTo,
  };
};

export const getNthGradientColor = (
  theme: IReqoreTheme,
  colors?: TReqoreEffectGradientColors,
  nth: number = 1
): TReqoreHexColor | undefined => {
  const _colors =
    typeof colors === 'string' ? buildGradientColorsFromString(theme, colors) : colors;

  if (_colors) {
    return getColorFromMaybeString(theme, Object.values(_colors)[nth - 1]);
  }

  return undefined;
};

export const getGradientMix = (
  theme: IReqoreTheme,
  colors: TReqoreEffectGradientColors,
  fallback?: TReqoreHexColor
): TReqoreHexColor | undefined => {
  const _colors =
    typeof colors === 'string' ? buildGradientColorsFromString(theme, colors) : colors;

  if (!_colors) {
    return fallback;
  }

  // If there are more than 2 colors, we can't mix them, so we get the first and last color
  const gradientColor1: TReqoreHexColor = getNthGradientColor(theme, _colors);
  const gradientColor2: TReqoreHexColor = getNthGradientColor(theme, _colors, size(_colors));

  return RGBAToHexA(
    mix(
      0.5,
      gradientColor1 === '#00000000' ? theme.main : gradientColor1,
      gradientColor2 === '#00000000' ? theme.main : gradientColor2
    ) as TReqoreHexColor
  );
};

/**
 * The theme's secondary text color (`theme.text.secondary`), where it reads at least 3:1 on the
 * surface the text is drawn on (`theme.main`, the component's own); else `undefined`, and the
 * component keeps its own derivation. A palette names its secondary grey once (#a6a6af), and
 * Markdown prose, descriptions and statistic labels match it instead of each being the readable
 * color at an opacity of its own (a template's description in a drawer read brighter than the
 * drawer's other secondary text).
 */
export const getSecondaryTextColor = (
  theme: Pick<IReqoreTheme, 'text' | 'main'> | undefined
): TReqoreHexColor | undefined => {
  const secondary = theme?.text?.secondary;

  if (!secondary || !theme?.main) {
    return undefined;
  }

  try {
    return getContrast(secondary, theme.main) >= 3 ? secondary : undefined;
  } catch {
    return undefined;
  }
};

/**
 * The effect secondary text is drawn with: the theme's secondary color where it reads, else the
 * readable color at `opacity` (each component's own default, as before).
 */
export const getSecondaryTextEffect = (
  theme: Pick<IReqoreTheme, 'text' | 'main'> | undefined,
  opacity: number
): IReqoreEffect => {
  const color = getSecondaryTextColor(theme);

  return color ? { color } : { opacity };
};
