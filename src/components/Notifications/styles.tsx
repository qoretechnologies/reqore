import { rgba } from 'polished';
import { css, keyframes } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import { PADDING_FROM_SIZE, TSizes } from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import { fadeIn } from '../../helpers/animations';
import {
  changeDarkness,
  changeLightness,
  getMainBackgroundColor,
  getNotificationIntent,
  getReadableColor,
  getReadableColorFrom,
} from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { resolvePadding, TReqorePadded } from '../../helpers/utils';
import { RaisedElement } from '../../styles';
import { IWithReqoreOpaque } from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { StyledEffect } from '../Effect';

/**
 * The classic notification surface, shared with `ReqoreMessage`. Kept in its
 * own module so that Message — which sits under Popover, under Icon — never
 * has to load the notification COMPONENT and everything it renders with
 * (buttons, control groups); a component that deep in the graph would drag
 * Button, Panel and Input in before Icon finished evaluating.
 */

export type IReqoreNotificationType = TReqoreIntent;

export interface IReqoreNotificationStyle extends IWithReqoreOpaque {
  theme: IReqoreTheme;
  type?: IReqoreNotificationType;
  clickable?: boolean;
  timeout?: number;
  intent?: TReqoreIntent;
  hasShadow?: boolean;
  fluid?: boolean;
  flat?: boolean;
  minimal?: boolean;
  size?: TSizes;
  asMessage?: boolean;
  margin?: 'top' | 'bottom' | 'both' | 'none';
  backgroundBlur?: number;
  raised?: boolean;
  $padded?: TReqorePadded;
  $paddingSize?: TSizes;
}

const timeoutAnimation = keyframes`
  0% {
    width: 100%;
  }
  100% {
    width: 0;
  }
`;

/**
 * A message on the panel surface (`theme.messageSurface: 'panel'`): the surface and hairline
 * of `theme.panel`, or what a panel derives from the theme's own main colour — never the
 * intent's, which the message's theme carries as its `main`.
 */
const getMessagePanelColors = (theme: IReqoreTheme) => {
  const base = { ...theme, main: theme.originalMain ?? theme.main };
  const surface = theme.panel?.main ?? changeDarkness(getMainBackgroundColor(base), 0.03);
  return {
    surface,
    hairline: theme.panel?.border ?? changeLightness(getMainBackgroundColor(base), 0.08),
    text: getReadableColorFrom(surface, true),
  };
};

/** The intents that need a person: their panel-surface message glows in its corner. */
const GLOWING_MESSAGE_INTENTS: TReqoreIntent[] = ['danger', 'warning'];

/**
 * The corner glow's shape: an ellipse from the top-left corner, as wide as 45% of the message and
 * as tall as the message. A message about 700px wide keeps the 320px glow it had; a short, wide
 * one (a line in a card) glows in its first part and is the panel surface after it. A fixed
 * 320px circle covered the whole of a small message, so it read as a red or amber fill.
 */
export const MESSAGE_GLOW_SHAPE = 'ellipse 45% 100% at 0% 0%';

/** Whether a message is drawn on the panel surface rather than tinted with its intent. */
export const isPanelSurfaceMessage = (theme: IReqoreTheme, asMessage?: boolean) =>
  !!asMessage && theme.messageSurface === 'panel';

export const StyledReqoreNotification = styled(StyledEffect).withConfig({
  // The notification renders as `animated.div` (see `as` below), so styled-components
  // treats it as a component target and forwards everything not listed here — react-spring
  // then spreads the leftovers onto the real `<div>`. Every styling-only prop the css
  // blocks read must therefore be named explicitly; the DOM-attribute validator does not
  // apply to a component target and cannot catch them.
  shouldForwardProp: omitStyleProps(
    'asMessage',
    'backgroundBlur',
    'blur',
    'clickable',
    // Handed to popover content.
    'closePopover',
    'customTheme',
    'fill',
    'fixed',
    'flat',
    'fluid',
    'hasShadow',
    'margin',
    'maxWidth',
    'minimal',
    'opaque',
    'raised',
    'size',
    'spaceBetween',
    'stack',
    'timeout',
    'tooltip'
  ),
})<IReqoreNotificationStyle>`
  min-width: ${({ fluid }) => (!fluid ? '30px' : undefined)};
  max-width: ${({ maxWidth, fluid, fixed }) => maxWidth || (fluid && !fixed ? '100%' : undefined)};
  border-radius: 5px;
  display: flex;
  flex: ${({ fluid, fixed }) => (fixed ? '0 0 auto' : fluid ? '1 auto' : '0 0 auto')};
  align-self: ${({ fixed, fluid }) => (fixed ? 'flex-start' : fluid ? 'stretch' : undefined)};
  overflow: hidden;
  position: relative;
  transition: all 0.2s ease-out;

  ${({ margin, size = 'normal' }) => css`
    margin-top: ${margin === 'top' || margin === 'both'
      ? `${PADDING_FROM_SIZE[size]}px`
      : undefined};
    margin-bottom: ${margin === 'bottom' || margin === 'both'
      ? `${PADDING_FROM_SIZE[size]}px`
      : undefined};
  `};

  // Do not fade in the component if it's a message
  ${({ asMessage }) => {
    if (asMessage) {
      return undefined;
    }
    // not where motion is unwelcome: there it is on screen at once
    return css`
      animation: 0.2s ${fadeIn} ease-in;

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `;
  }}

  &:not(:first-child) {
    margin-top: ${({ asMessage, size }) =>
      asMessage ? undefined : `${PADDING_FROM_SIZE[size]}px`};
  }

  ${({
    theme,
    type,
    intent,
    clickable,
    timeout,
    hasShadow,
    flat,
    minimal,
    opaque = true,
    backgroundBlur,
    raised,
    asMessage,
  }: IReqoreNotificationStyle) => isPanelSurfaceMessage(theme, asMessage)
    ? (() => {
        const colors = getMessagePanelColors(theme);
        const glow = intent && GLOWING_MESSAGE_INTENTS.includes(intent);
        return css`
          background-color: ${minimal ? 'transparent' : colors.surface};
          ${glow &&
          !minimal &&
          css`
            background-image: radial-gradient(
              ${MESSAGE_GLOW_SHAPE},
              ${rgba(getNotificationIntent(theme, intent), 0.22)},
              transparent
            );
          `}
          border: ${flat ? 0 : '1px solid'};
          border-color: ${colors.hairline};
          color: ${minimal ? 'inherit' : colors.text};

          ${clickable &&
          css`
            cursor: pointer;
            @media ${reqoreMedia.hover} {
              &:hover {
                background-color: ${minimal ? 'transparent' : changeLightness(colors.surface, 0.02)};
              }
            }
          `}
        `;
      })()
    : css`
    background-color: ${minimal
      ? 'transparent'
      : opaque
      ? changeLightness(theme.main, 0.1)
      : rgba(getNotificationIntent(theme, intent || type), 0.3)};
    border: ${flat ? 0 : '1px solid'};
    border-color: ${changeLightness(getNotificationIntent(theme, intent || type), 0.2)};

    ${backgroundBlur &&
    css`
      backdrop-filter: blur(${backgroundBlur}px);
    `}

    ${hasShadow &&
    css`
      box-shadow: 0px 0px 30px 10px ${rgba('#000000', 0.3)};
    `}

    ${raised && flat && !minimal && RaisedElement}

    ${timeout &&
    css`
      &::before {
        content: '';
        position: absolute;
        display: block;
        top: 0;
        height: 3px;
        background-color: ${changeLightness(getNotificationIntent(theme, intent || type), 0.2)};
        animation-name: ${timeoutAnimation};
        animation-duration: ${timeout}ms;
      }
    `}

    color: ${minimal || !opaque
      ? 'inherit'
      : getReadableColor(theme, null, null, true, minimal ? theme.originalMain : undefined)};

    ${clickable &&
    css`
      cursor: pointer;
      @media ${reqoreMedia.hover} {
        &:hover {
          background-color: ${minimal
            ? 'transparent'
            : opaque
            ? changeDarkness(theme.main, 0.002)
            : rgba(getNotificationIntent(theme, intent || type), 0.4)};
          border-color: ${changeLightness(getNotificationIntent(theme, intent || type), 0.25)};
        }
      }
    `}
  `}
`;

export const StyledIconWrapper = styled.div<IReqoreNotificationStyle>`
  flex: 0 1 auto;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.2s ease-out;

  ${({ clickable, theme, intent, type }) =>
    clickable &&
    css`
      margin-top: unset;
      height: unset;

      .reqore-icon {
        transform: scale(0.85);
      }

      @media ${reqoreMedia.hover} {
        &:hover {
          cursor: pointer;
          background-color: ${changeLightness(getNotificationIntent(theme, intent || type), 0.02)};
          .reqore-icon {
            transform: scale(1);
          }
        }
      }
    `}
`;

export const StyledNotificationInnerContent = styled.div<IReqoreNotificationStyle>`
  flex: 1;
  display: flex;
  flex-flow: column;
  justify-content: center;

  .reqore-heading {
    line-height: 1;
  }
`;

export const StyledNotificationContentWrapper = styled.div<IReqoreNotificationStyle>`
  flex: 1;
  display: flex;
  justify-content: center;
  padding: ${({ size = 'normal', $padded = true, $paddingSize }: IReqoreNotificationStyle) =>
    resolvePadding({
      padded: $padded,
      paddingSize: $paddingSize ?? size,
      verticalMultiplier: 1,
      horizontalMultiplier: 1,
    })};
`;

export const StyledNotificationTitle = styled.h4`
  margin: 0 0 5px 0;
  padding: 0;
  display: flex;
  align-items: center;
`;

export const StyledNotificationContent = styled.div`
  margin: 0;
  padding: 0;
  flex: 1;
  font-size: ${({ size = 'normal', theme }) => getTextSize(theme, size as TSizes)}px;
  overflow-wrap: anywhere;
  display: flex;
  flex-flow: column;
  justify-content: center;

  ${({ hasTitle, size = 'normal' }) =>
    hasTitle &&
    css`
      padding-top: ${PADDING_FROM_SIZE[size]}px;
    `}
`;

export const typeToIcon: { [type: string]: IReqoreIconName } = {
  info: 'InformationLine',
  pending: 'TimerLine',
  warning: 'AlarmWarningLine',
  danger: 'ErrorWarningLine',
  success: 'CheckFill',
  muted: 'Forbid2Line',
};

