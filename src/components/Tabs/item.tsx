import { omit } from 'lodash';
import { forwardRef, memo, useMemo, useState, useTransition } from 'react';
import { useUnmount, useUpdateEffect } from 'react-use';
import { css } from 'styled-components';
import { IReqoreTabsListItem, TReqoreTabsActiveMarker } from '.';
import { reqoreMedia } from '../../constants/breakpoints';
import { TSizes } from '../../constants/sizes';
import { IReqoreCustomTheme, IReqoreTheme } from '../../constants/theme';
import {
  changeLightness,
  getColorFromMaybeString,
  getFocusRingColor,
  getMainBackgroundColor,
  getReadableColor,
} from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IWithReqoreFlat } from '../../types/global';
import ReqoreButton, { StyledButton } from '../Button';
import ReqoreControlGroup from '../ControlGroup';
import { TReqoreEffectColor } from '../Effect';

export interface IReqoreTabListItemProps extends IReqoreTabsListItem, IWithReqoreFlat {
  active?: boolean;
  vertical?: boolean;
  /** How the active tab is marked — see `IReqoreTabsProps.activeTabMarker`. */
  activeTabMarker?: TReqoreTabsActiveMarker;
  /** Explicit colour for the `line` marker — see `IReqoreTabsProps`. */
  activeTabMarkerColor?: TReqoreEffectColor;
  onCloseClick?: any;
  customTheme?: IReqoreCustomTheme;
  size?: TSizes;
  wrapTabNames?: boolean;
  fill?: boolean;
  className?: string;
  padded?: boolean;
  useReactTransition?: boolean;
}

export interface IReqoreTabListItemStyle extends IReqoreTabListItemProps {
  theme: IReqoreTheme;
  closable?: boolean;
  activeColor: string;
}

// The props the item's styles read. A `div` drops most of them on its own, but not `fill` (an SVG
// attribute) or `disabled`, and a component given as the tab's `as` would receive all of them.
export const StyledTabListItem = styled.div.withConfig({
  shouldForwardProp: omitStyleProps(
    'active',
    'activeColor',
    'activeTabMarker',
    'disabled',
    'fill',
    'fixed',
    'intent',
    'padded',
    'size',
    'theme',
    'vertical'
  ),
})<IReqoreTabListItemStyle>`
  ${({
    theme,
    disabled,
    vertical,
    fill,
    fixed,
    padded,
    active,
    activeTabMarker,
    activeColor,
  }: IReqoreTabListItemStyle) => {
    return css`
      display: flex;
      flex-shrink: 0;
      position: relative;
      align-items: center;
      width: ${vertical ? `100%` : undefined};

      ${vertical
        ? css`
            ${StyledButton}:last-child {
              border-right: 0;
            }
            ${StyledButton}:last-child {
              border-top-right-radius: 0 !important;
              border-bottom-right-radius: 0 !important;
            }

            ${padded === false &&
            css`
              &:first-child {
                padding-top: 0;
              }
              &:last-child {
                padding-bottom: 0;
              }
            `}
          `
        : css`
            ${StyledButton} {
              border-bottom: 0;
            }
            ${StyledButton}:first-child {
              border-bottom-left-radius: 0 !important;
            }
            ${StyledButton}:last-child {
              border-bottom-right-radius: 0 !important;
            }

            ${padded === false &&
            css`
              &:first-child {
                padding-left: 0;
              }
              &:last-child {
                padding-right: 0;
              }
            `}
          `}

      ${fill && !fixed
        ? css`
            flex: 1 0 auto;
          `
        : undefined}

      ${disabled &&
      css`
        cursor: not-allowed;
        > * {
          opacity: 0.5;
        }
      `}

      ${activeTabMarker === 'line' &&
      css`
        /* The tab itself stays transparent — the active one is marked by a bar
           along the list's edge, not a filled background, so the button's own
           active fill has to go. The square corners are for the hover wash
           below: a rounded wash would read as a pill sitting in the strip.
           (The border needs no handling: a line marker forces the button flat,
           which already zeroes its width.) */
        ${StyledButton} {
          background-color: transparent !important;
          border-radius: 0 !important;
        }

        /* A button draws a 2px outline on :hover, :focus and :active. On an
           underline tab each of those reads as a boxed button fighting the bar,
           and the :focus one OUTLASTS the interaction — it survives until you
           click something else, which is what makes a freshly-picked tab look
           wrong until you move on. Drop all three and give hover a wash instead. */
        ${StyledButton}:focus,
        ${StyledButton}:active {
          outline: none !important;
        }

        @media ${reqoreMedia.hover} {
          ${StyledButton}:hover {
            outline: none !important;
            background-color: ${changeLightness(getMainBackgroundColor(theme), 0.1)} !important;
          }
        }

        /* Keyboard users still need to see where they are; :focus-visible only
           matches keyboard focus, so this never returns on a mouse click. */
        ${StyledButton}:focus-visible {
          outline: 2px solid ${getFocusRingColor(theme)} !important;
          outline-offset: -2px;
        }

        ${active &&
        css`
          box-shadow: inset ${vertical ? '-2px 0 0 0' : '0 -2px 0 0'}
            ${activeColor || 'currentColor'};

          /* The label has to be re-coloured wherever the background is overridden.
             An active button derives its text colour FROM the fill it paints, so
             suppressing that fill above leaves a colour chosen for a surface that is
             no longer there — and with an intent the fill is light, so the label
             resolves to near-black and disappears against the page.

             Do not "fix" this by making the button honour transparent in its active
             state: a selected menu item is transparent + active precisely so the
             active fill can show the selection (Menu/item.tsx), and removing it there
             makes every dropdown selection invisible. The pairing is intentional
             elsewhere; the tab is the one place the fill is unwanted, so the tab is
             where it is undone.

             The label takes the theme's readable colour, NOT the marker colour:
             activeTabMarkerColor exists so the bar can be coloured independently of
             the label (a white label under a brand-coloured bar), and tinting the
             label with it would collapse that distinction. */
          ${StyledButton} {
            color: ${getReadableColor(theme, undefined, undefined, false)} !important;
            /* The bar again, on the button: the hover wash is the button's own
               background, painted over the item's inset shadow, so hovering the
               selected tab hid its bar — right after a click it looked unselected. */
            box-shadow: inset ${vertical ? '-2px 0 0 0' : '0 -2px 0 0'}
              ${activeColor || 'currentColor'} !important;
          }
        `}
      `}
    `;
  }}

  a {
    text-decoration: none;

    @media ${reqoreMedia.hover} {
      &:hover > * {
        text-decoration: underline;
      }
    }
  }
`;

const ReqoreTabsListItem = memo(
  forwardRef<HTMLDivElement, IReqoreTabListItemProps>(
    (
      {
        tooltip,
        label,
        props,
        icon,
        active,
        as,
        disabled,
        vertical,
        onClick,
        activeIntent,
        activeTabMarker,
        activeTabMarkerColor,
        onCloseClick,
        fill,
        intent,
        size = 'normal',
        closeIcon,
        closeLabel,
        customTheme,
        className,
        flat = true,
        wrapTabNames,
        padded,
        useReactTransition,
        ...rest
      }: IReqoreTabListItemProps,
      ref
    ) => {
      const [isPending, startTransition] = useTransition();
      const [isStillPending, setStillPending] = useState(false);
      const [loadingTimer, setLoadingTimer] = useState(null);
      const { setRef } = useCombinedRefs(ref);
      const closeName = useMemo(
        () =>
          closeLabel ??
          (typeof label === 'string' || typeof label === 'number' ? `Close ${label}` : 'Close'),
        [closeLabel, label]
      );
      const theme = useReqoreTheme('main', customTheme, undefined);
      // Marker colour, most specific first: an explicit colour, then the active
      // intent's, and failing both the tab's own text colour via `currentColor`.
      // The explicit one is resolved through the theme — `TReqoreEffectColor`
      // accepts semantic values ('info', 'main:lighten:8') that are not valid CSS
      // on their own, and dropping one straight into a box-shadow kills the rule.
      const markerIntent = activeIntent || intent;
      const activeColor = activeTabMarkerColor
        ? getColorFromMaybeString(theme, activeTabMarkerColor)
        : markerIntent
        ? theme.intents[markerIntent]
        : undefined;

      useUpdateEffect(() => {
        if (isPending) {
          setLoadingTimer(
            setTimeout(() => {
              setStillPending(() => true);
            }, 300)
          );
        } else {
          clearTimeout(loadingTimer);
          setStillPending(false);
          setLoadingTimer(null);
        }
      }, [isPending]);

      useUnmount(() => {
        clearTimeout(loadingTimer);
      });

      const handleClick = (event) => {
        if (!useReactTransition) {
          onClick?.(event);
          return;
        }

        startTransition(() => {
          onClick?.(event);
        });
      };

      // A `line` marker owns the active indicator, so the tab itself is always
      // flat: a non-flat list still wants its edge rule, but boxing each tab
      // would compete with the bar and read as a button, not a tab.
      const isLineMarker = activeTabMarker === 'line';

      const renderButton = () => (
        <ReqoreButton
          flat={isLineMarker ? true : intent ? false : flat}
          fluid={fill || vertical}
          icon={icon}
          minimal
          wrap={wrapTabNames}
          intent={active ? activeIntent || intent : intent}
          active={active}
          disabled={disabled}
          onClick={handleClick}
          tooltip={tooltip}
          customTheme={theme}
          className={`reqore-tabs-list-item ${active ? 'reqore-tabs-list-item-active' : ''}`}
          size={size}
          {...omit(rest, ['id'])}
          loading={isStillPending || rest.loading}
        >
          {label}
        </ReqoreButton>
      );

      return (
        <StyledTabListItem
          ref={setRef}
          {...props}
          className={className}
          intent={intent}
          as={as}
          size={size}
          active={active}
          disabled={disabled}
          vertical={vertical}
          theme={theme}
          fill={fill}
          fixed={rest.fixed}
          padded={padded}
          activeTabMarker={activeTabMarker}
          activeColor={activeColor}
        >
          {!onCloseClick || disabled ? (
            renderButton()
          ) : (
            <ReqoreControlGroup stack size={size} fluid={fill || vertical} fill={wrapTabNames}>
              {renderButton()}
              {onCloseClick && !disabled ? (
                <ReqoreButton
                  fixed
                  flat={isLineMarker ? true : intent ? false : flat}
                  icon={closeIcon || 'CloseLine'}
                  // An icon alone named nothing for a screen reader: it says which tab it closes.
                  tooltip={closeName}
                  aria-label={closeName}
                  intent={active ? activeIntent || intent : intent}
                  minimal
                  wrap={wrapTabNames}
                  active={active}
                  className='reqore-tabs-list-item-close'
                  customTheme={theme}
                  size={size}
                  onClick={(event) => {
                    event.stopPropagation();
                    onCloseClick?.();
                  }}
                />
              ) : null}
            </ReqoreControlGroup>
          )}
        </StyledTabListItem>
      );
    }
  )
);

export default ReqoreTabsListItem;
