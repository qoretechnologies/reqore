/**
 * The px a `size` renders its text at, as the theme decides it.
 *
 * `theme.typeScale` names the sizes an app wants at its own px; everything it leaves out is
 * Reqore's own table (`TEXT_FROM_SIZE`, `CONTROL_TEXT_FROM_SIZE`, `TAG_TEXT_FROM_SIZE`). Every
 * component reads its text size through one of these three, so a theme decides the type scale
 * of the whole app in one place, and a theme without `typeScale` renders exactly as before.
 */
import {
  CONTROL_TEXT_FROM_SIZE,
  HEADER_LEVEL_TO_PX,
  TAG_TEXT_FROM_SIZE,
  TEXT_FROM_SIZE,
  TSizes,
} from '../constants/sizes';
import { merge } from 'lodash';
import { IReqoreTheme } from '../constants/theme';
import type { IReqoreCustomTheme } from '../hooks/useTheme';

type TReqoreTypeScaleTheme = Pick<IReqoreTheme, 'typeScale'> | undefined;

/**
 * px for running text at `size`: paragraphs, spans, links, table cells, panel / accordion /
 * callout / bubble / notification / data view text, and `effect.textSize` given as a size name.
 */
export const getTextSize = (theme: TReqoreTypeScaleTheme, size: TSizes): number =>
  theme?.typeScale?.text?.[size] ?? TEXT_FROM_SIZE[size];

/**
 * px for a control's text at `size`: buttons, inputs, textareas, tabs, checkboxes, the segmented
 * control, progress labels and a tag's actions.
 */
export const getControlTextSize = (theme: TReqoreTypeScaleTheme, size: TSizes): number =>
  theme?.typeScale?.control?.[size] ?? CONTROL_TEXT_FROM_SIZE[size];

/** px for a tag's, a badge's or a keyboard key's text at `size`. */
export const getTagTextSize = (theme: TReqoreTypeScaleTheme, size: TSizes): number =>
  theme?.typeScale?.tag?.[size] ?? TAG_TEXT_FROM_SIZE[size];

/**
 * px for a heading at `level` (1-6): ReqoreHeading, and a panel's, card's, drawer's or modal's
 * title. `undefined` for a level outside 1-6.
 */
export const getHeadingSize = (theme: TReqoreTypeScaleTheme, level: number): number | undefined =>
  theme?.typeScale?.heading?.[level as 1 | 2 | 3 | 4 | 5 | 6] ?? HEADER_LEVEL_TO_PX[level];

/**
 * A custom theme with the type scale it inherits. A `customTheme` with a `typeScale` gives its
 * text sizes to everything inside it, as a theme gives them to the app: `parent` is the custom
 * theme a component is inside, and its sizes are kept under those `own` names itself. Only the
 * type scale is inherited this way; where nothing above set one, `own` is given back as it is.
 */
export const withInheritedTypeScale = (
  own: IReqoreCustomTheme | undefined,
  parent: IReqoreCustomTheme | undefined
): IReqoreCustomTheme | undefined =>
  parent?.typeScale
    ? { ...own, typeScale: merge({}, parent.typeScale, own?.typeScale) }
    : own;
