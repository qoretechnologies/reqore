import { css } from 'styled-components';
import { StyledTextEffect } from './components/Effect';
import { reqoreMedia } from './constants/breakpoints';
import { TAP_AREAS_AWAY_ATTRIBUTE } from './helpers/layout';
import { StyledIconWrapper } from './components/Icon';
import styled, { omitStyleProps } from './helpers/styled';

export const INACTIVE_ICON_SCALE = 0.85;
export const ACTIVE_ICON_SCALE = 0.93;

// `wrap` sets how a label breaks; on a `span` it is not an attribute.
export const StyledContent = styled(StyledTextEffect).withConfig({
  shouldForwardProp: omitStyleProps('wrap'),
})`
  position: relative;

  ${({ wrap }) =>
    !wrap
      ? css`
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100%;
        `
      : css`
          word-break: break-word;
        `}
`;

export const StyledActiveContent = styled(StyledTextEffect).withConfig({
  shouldForwardProp: omitStyleProps('wrap'),
})`
  position: absolute;
  transform: translateY(-150%);
  opacity: 0;
  transition: all 0.2s ease-out;
  filter: blur(10px);

  ${({ wrap }) =>
    !wrap
      ? css`
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100%;
        `
      : css`
          word-break: break-word;
        `}
`;

export const StyledInActiveContent = styled(StyledTextEffect).withConfig({
  shouldForwardProp: omitStyleProps('wrap'),
})`
  position: absolute;
  transform: translateY(0);
  transition: all 0.2s ease-out;

  ${({ wrap }) =>
    !wrap
      ? css`
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100%;
        `
      : css`
          word-break: break-word;
        `}
`;

export const StyledInvisibleContent = styled(StyledTextEffect).withConfig({
  shouldForwardProp: omitStyleProps('wrap'),
})`
  visibility: hidden;
  position: relative;
  overflow: hidden;

  ${({ wrap }) =>
    !wrap
      ? css`
          white-space: nowrap;
        `
      : css`
          word-break: break-word;
        `}
`;

export const AnimatedTextElement = css`
  ${StyledActiveContent} {
    transform: translateY(0px);
    filter: blur(0);
    opacity: 1;
  }

  ${StyledInActiveContent} {
    transform: translateY(150%);
    filter: blur(10px);
    opacity: 0;
  }
`;

/**
 * The scale a field, a button or a tag gives the icons it holds, kept on the icon as a custom
 * property, so what is drawn inside the icon (a finger's area, `TapArea`) can be sized in the
 * page's px rather than shrinking with the icon.
 */
export const ICON_SCALE_PROPERTY = '--reqore-icon-scale';

export const InactiveIconScale = css`
  ${StyledIconWrapper} {
    ${ICON_SCALE_PROPERTY}: ${INACTIVE_ICON_SCALE};
    transform: scale(var(${ICON_SCALE_PROPERTY}));
  }
`;

export const ActiveIconScale = css`
  ${StyledIconWrapper} {
    ${ICON_SCALE_PROPERTY}: ${ACTIVE_ICON_SCALE};
    transform: scale(var(${ICON_SCALE_PROPERTY}));
  }
`;

export const ChildActiveIconScale = css`
  > ${StyledIconWrapper} {
    ${ICON_SCALE_PROPERTY}: ${ACTIVE_ICON_SCALE};
    transform: scale(var(${ICON_SCALE_PROPERTY}));
  }
`;

/** The icon grows under the pointer, only where a pointer hovers (`reqoreMedia.hover`). */
export const ScaleIconOnHover = css`
  @media ${reqoreMedia.hover} {
    &:hover {
      ${ActiveIconScale}
    }
  }
`;

/**
 * A control's box is its size's height, whatever the flex host around it does. A `height` alone is
 * only a flex item's starting size: in a column host a control that may shrink (an input, or a
 * `fixed` checkbox, both `flex: 0 1 auto`) was drawn shorter than its size, so a search box above a
 * long list stood at half its height with the list over its lower half. Its height is its floor too.
 */
export const controlHeight = (px: number) => css`
  height: ${px}px;
  min-height: ${px}px;
`;

export const DisabledElement = css`
  pointer-events: none;
  opacity: 0.4;
  cursor: not-allowed;
`;

export const ReadOnlyElement = css`
  cursor: not-allowed;
`;

/**
 * Subtle "raised" effect — adds a 1px inset highlight on the top edge and a
 * 1px inset shadow on the bottom edge so a borderless surface reads as a
 * tactile, slightly elevated card. Designed to be paired with `flat={true}`
 * (no border); pass `raised={true}` on supporting components.
 *
 * The colours are theme-neutral additive overlays (white-on-dark, black-on-
 * light) so the same recipe lights up correctly across every Reqore theme.
 */
/** The two inset layers a raised surface paints — exported so a surface that
 *  also carries an effect glow can compose both into one `box-shadow` instead
 *  of one overriding the other. */
export const RAISED_SHADOWS =
  'inset 0 1px 0 rgba(255, 255, 255, 0.06), inset 0 -1px 0 rgba(0, 0, 0, 0.22)';

export const RaisedElement = css`
  box-shadow: ${RAISED_SHADOWS};
`;

/** The least area (px each way) a finger needs to hit a control: a `tapArea` of `true`. */
export const REQORE_TAP_AREA = 44;

/**
 * A control's area for a finger: `true` for {@link REQORE_TAP_AREA}, a number for px of its own,
 * nothing (or `false`, or 0) for the control's own box.
 */
export type TReqoreTapArea = boolean | number;

/** The px each way a tap area asks for, or `undefined` where it asks for none. */
export const getTapAreaSize = (tapArea?: TReqoreTapArea): number | undefined =>
  tapArea === true
    ? REQORE_TAP_AREA
    : typeof tapArea === 'number' && tapArea > 0
      ? tapArea
      : undefined;

/** On an element that draws a tap area ({@link TapArea}), so a box around it that would cut the area can see it. */
export const TAP_AREA_ATTRIBUTE = 'data-reqore-tap-area';

/** The attribute an element drawing a tap area of `tapArea` carries ({@link TAP_AREA_ATTRIBUTE}), to spread on it. */
export const tapAreaMark = (tapArea?: TReqoreTapArea): Record<string, string> =>
  getTapAreaSize(tapArea) ? { [TAP_AREA_ATTRIBUTE]: '' } : {};

/**
 * A control's tap area: under a coarse pointer only, an unseen `::after` centred on the control
 * reaches at least the area's px each way, so a finger that lands just beside a small control
 * still reaches it. What is drawn does not change, nor the control's size or place; with a mouse
 * nothing changes at all. The control stops clipping what it holds there (its own clip would cut
 * the area), and it must be positioned, and it carries {@link tapAreaMark}. An ancestor that clips its content
 * cuts the area too: see {@link TapAreaRoom}.
 *
 * The area is no part of any box's scroll range: the control is laid out on its own there
 * (`contain: layout`), so what reaches past it is drawn and reached but scrolls nothing. A box the
 * control ends, a panel's content, a form's group, could be pushed a few px sideways or down by a
 * finger before. The control has no baseline of its own there: in a row aligned by baseline it
 * sits on its lower edge.
 */
export const TapArea = (tapArea?: TReqoreTapArea) => {
  const size = getTapAreaSize(tapArea);

  if (!size) {
    return undefined;
  }

  // From the control's middle, half the area, where the control is smaller than it. An icon a
  // field draws smaller (its scale) draws its area smaller too, so the area is that much larger
  // inside it, and as large as asked on the page.
  const reach = `min(0px, calc(50% - ${size / 2}px / var(${ICON_SCALE_PROPERTY}, 1)))`;

  return css`
    @media ${reqoreMedia.coarsePointer} {
      && {
        overflow: visible;
        contain: layout;
      }

      &&::after {
        content: '';
        position: absolute;
        top: ${reach};
        bottom: ${reach};
        left: ${reach};
        right: ${reach};
      }

      /* put away while a fit is read (readWithoutTapAreas): it takes no room, and is no overflow */
      [${TAP_AREAS_AWAY_ATTRIBUTE}] &&::after,
      &&[${TAP_AREAS_AWAY_ATTRIBUTE}]::after {
        display: none;
      }
    }
  `;
};

/**
 * Room for a tap area inside a box that clips its content (a field around its clear button):
 * under a coarse pointer the box stops clipping, so the area can reach past its edge.
 */
export const TapAreaRoom = (tapArea?: TReqoreTapArea) =>
  getTapAreaSize(tapArea)
    ? css`
        @media ${reqoreMedia.coarsePointer} {
          && {
            overflow: visible;
          }
        }
      `
    : undefined;
