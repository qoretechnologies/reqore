import { css } from 'styled-components';
import { IReqoreButtonProps } from '../components/Button';
import { hasRowActionLabel } from '../components/RowActionsMenu/hasRowActionLabel';
import { reqoreMedia } from '../constants/breakpoints';
import {
  CONTROL_HORIZONTAL_PADDING_FROM_SIZE,
  CONTROL_VERTICAL_PADDING_FROM_SIZE,
  ICON_FROM_SIZE,
  SIZE_TO_PX,
  TSizes,
} from '../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../constants/theme';
import { getTapAreaSize, INACTIVE_ICON_SCALE, TAP_AREA_ATTRIBUTE } from '../styles';

/*
 * Where the last button of a line ends. In tight padding the button's box is the line, in wide padding its icon:
 * a panel's title bar, a collection item and a notification pad by one step (8px at `normal`), and their last
 * button's box ends where that padding starts, which is what one sees as soon as the button is pointed at. An
 * entity row and a callout pad by three steps, room for the box to reach into, so there an icon with no edge ends
 * exactly as far in as the words start.
 */

/** A button as its host declares it, or a group of them. */
export type ILineEndButton = Partial<IReqoreButtonProps> & { group?: ILineEndButton[] };

/**
 * Whether an action is drawn with no edge and no fill at rest: `flat`, and `minimal` or `transparent`. A minimal
 * one is washed in its intent or its own colour, and that is a fill - except where the theme draws the intent as
 * words or as an outline, which an icon alone gets no box from (`theme.buttons.intentLook`). A group has the one
 * outline of its buttons.
 */
export const isEdgeless = (
  action: ILineEndButton,
  theme: IReqoreTheme,
  rowIntent?: TReqoreIntent
): boolean => {
  if (action.group?.length) {
    return action.group.every((child) => isEdgeless(child, theme, rowIntent));
  }
  if (!action.flat || action.active || !(action.minimal || action.transparent)) {
    return false;
  }

  const intent = action.intent ?? rowIntent;
  const intentLook = intent ? theme.buttons?.intentLook?.[intent] : undefined;
  if (intentLook === 'outline' && hasRowActionLabel(action.label) && !action.transparent) {
    return false;
  }

  return (
    !!action.transparent ||
    ((!intent || !!intentLook) && !action.effect?.gradient && !action.customTheme?.main)
  );
};

/** Whether all an action draws is its icon. */
export const isIconOnly = (action: ILineEndButton): boolean =>
  !!action.icon &&
  !hasRowActionLabel(action.label) &&
  !action.group?.length &&
  !action.rightIcon &&
  !action.description &&
  !action.leading &&
  !(action.shortcut && action.shortcutHint !== false) &&
  !action.leftIconProps &&
  !(action.badge || action.badge === 0);

/** The last button of a line, drawn as its icon alone with no edge: what it takes for the icon to end the line. */
export interface ILineEndGlyph {
  /** The width of the button, px. */
  width: number;
  /** From the button's middle to the end of what its icon draws, px. */
  reach: number;
  /** The button's own padding at its sides, px. */
  padding: number;
  /** The px a finger's area is asked to be, where the button has one. */
  tapArea?: number;
}

/**
 * How the last button of a line is measured, for {@link endOnContentEdge}: give it only a button that is its icon
 * alone (`isIconOnly`) with no edge (`isEdgeless`). `glyphEnd` is where the icon's drawing ends (`useGlyphEnd`).
 */
export const getLineEndGlyph = (
  button: ILineEndButton,
  size: TSizes,
  theme: IReqoreTheme,
  glyphEnd: number,
  defaultTapArea = false
): ILineEndGlyph => {
  const buttonSize = button.size ?? size;
  const compact = button.compact ?? theme.buttons?.compact ?? true;
  const padding = button.square
    ? 0
    : (compact ? CONTROL_VERTICAL_PADDING_FROM_SIZE : CONTROL_HORIZONTAL_PADDING_FROM_SIZE)[buttonSize];

  return {
    width: Math.max(SIZE_TO_PX[buttonSize], ICON_FROM_SIZE[buttonSize] + padding * 2),
    reach: ICON_FROM_SIZE[buttonSize] * INACTIVE_ICON_SCALE * (glyphEnd - 0.5),
    padding,
    tapArea: getTapAreaSize(button.tapArea ?? defaultTapArea),
  };
};

/** Whether the button's box can reach far enough into `room` px of padding for its icon, centred in it, to end the line. */
export const lineEndGlyphFits = ({ width, reach }: ILineEndGlyph, room: number): boolean =>
  width / 2 - reach <= room;

/**
 * A last action drawn as its icon alone, with no edge: what one sees of it, the icon, ends on the edge of the
 * row's content, as the words start on the other. Its unseen box, and a finger's area around it, reach into the
 * row's padding and never past the row's edge: where the padding is less than the box needs, the icon goes the
 * rest of the way inside its box. A row with no padding at its side has nowhere to reach, and is left as it is.
 */
export const endOnContentEdge = ({ width, reach, padding, tapArea }: ILineEndGlyph, room: number) => {
  if (!room) {
    return undefined;
  }

  const past = Math.max(0, width / 2 - reach);
  const over = Math.min(past, room);
  const inside = past - over;
  const areaPast = tapArea ? Math.max(0, (tapArea - width) / 2) : 0;
  const areaEnd = Math.min(areaPast, room - over);

  return css`
    margin-right: -${over}px;

    ${inside > 0 &&
    css`
      > .reqore-button:last-child {
        padding-left: ${padding + inside * 2}px;
      }
    `}

    /* a finger's area as wide as asked, moved back into the row */
    ${areaEnd < areaPast &&
    css`
      @media ${reqoreMedia.coarsePointer} {
        > .reqore-button[${TAP_AREA_ATTRIBUTE}]:last-child::after {
          left: -${areaPast * 2 - areaEnd}px;
          right: -${areaEnd}px;
        }
      }
    `}
  `;
};
