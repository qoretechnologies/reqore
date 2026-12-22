import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  memo,
  ReactElement,
  ReactNode,
  useContext,
  useMemo,
} from 'react';
import { css } from 'styled-components';
import { useContext as useSelectedContext } from 'use-context-selector';
import { TSizes } from '../../constants/sizes';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import CustomThemeContext from '../../context/CustomThemeContext';
import { ReqoreSurfaceContext } from '../../context/SurfaceContext';
import { getColorFromMaybeString, getMainBackgroundColor } from '../../helpers/colors';
import styled from '../../helpers/styled';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IWithReqoreCustomTheme, IWithReqoreSize, IWithReqoreTooltip } from '../../types/global';
import { AVATAR_SIZE_FROM_SIZE, IReqoreAvatarProps, ReqoreAvatar } from '../Avatar';
import { TReqoreEffectColor } from '../Effect';
import { ReqoreTooltipComponent } from '../TooltipComponent';

/** The ring around each avatar of a group, in px: what parts it from the one it lies over. */
export const AVATAR_GROUP_RING_PX = 2;

export interface IReqoreAvatarGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    IWithReqoreCustomTheme,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /** The avatars (`ReqoreAvatar`), first on top. Each is drawn at the group's `size`. */
  children?: ReactNode;
  /**
   * The most circles the group draws, its "+N" included: with more avatars than that, the first
   * `max - 1` are drawn and a "+N" stands for the rest, so the group is never wider than `max`
   * circles. At least 2. Default: every avatar.
   */
  max?: number;
  /** How far each avatar lies over the one before it, in px. Default a quarter of its diameter. */
  overlap?: number;
  /**
   * The "+N"'s name, for a screen reader and its tooltip when the avatars it stands for have no
   * names: a string, or a function of how many it stands for. Default "N more".
   */
  overflowLabel?: string | ((hidden: number) => string);
  /**
   * The ring around each avatar, which parts it from the one it lies over. Default the surface the
   * group sits on (a host that paints one says so with `ReqoreSurfaceContext`), else the page's.
   */
  ringColor?: TReqoreEffectColor;
}

interface IStyledAvatarGroupProps {
  $count: number;
  $overlap: number;
  $ring: string;
}

/* The avatars overlap, the first on top: each lies a little under the one before it, and a ring in
   the surface's colour parts them. Where each stands is its own `nth-child` rule, so the first is
   above the second, and so on. */
const StyledAvatarGroup = styled.div<IStyledAvatarGroupProps>`
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  max-width: 100%;
  /* the ring takes no room: keep it inside the group's box */
  padding: ${AVATAR_GROUP_RING_PX}px;

  > .reqore-avatar {
    position: relative;
    box-shadow: 0 0 0 ${AVATAR_GROUP_RING_PX}px ${({ $ring }) => $ring};
  }

  > .reqore-avatar:not(:first-child) {
    margin-left: -${({ $overlap }) => $overlap}px;

    /* In the middle of the part that shows, not of the circle: under the one before it, "GH" lost
       its first letter's edge. A picture fills its circle, so it stays where it is. */
    > .reqore-avatar-initials,
    > .reqore-avatar-icon {
      position: relative;
      left: ${({ $overlap }) => ($overlap + AVATAR_GROUP_RING_PX) / 2}px;
    }
  }

  ${({ $count }) =>
    Array.from(
      { length: $count },
      (_, index) => css`
        > .reqore-avatar:nth-child(${index + 1}) {
          z-index: ${$count - index};
        }
      `
    )}
`;

const DEFAULT_OVERFLOW_LABEL = (hidden: number) => `${hidden} more`;

/**
 * A row of overlapping avatars, the first on top, each ringed in the surface's colour; past `max`
 * a "+N" stands for the rest and names them in its tooltip. For the people on a record, or the apps
 * a template uses (logos given `imageFit='contain'` sit inside their circles).
 */
export const ReqoreAvatarGroup = memo(
  forwardRef<HTMLDivElement, IReqoreAvatarGroupProps>(
    (
      {
        children,
        max,
        overlap,
        overflowLabel,
        ringColor,
        size = 'normal',
        customTheme,
        inheritCustomTheme,
        tooltip,
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      // The group's theme reaches its avatars, as a container's does; an inherited one passes on.
      const parentCustomTheme = useSelectedContext(CustomThemeContext);
      const cascadedCustomTheme =
        customTheme ?? (inheritCustomTheme === false ? undefined : parentCustomTheme);
      const surface = useContext(ReqoreSurfaceContext);
      const diameter = AVATAR_SIZE_FROM_SIZE[size as TSizes] ?? AVATAR_SIZE_FROM_SIZE.normal;

      const avatars = useMemo(
        () =>
          Children.toArray(children).filter(isValidElement) as ReactElement<IReqoreAvatarProps>[],
        [children]
      );
      const { shown, hidden } = useMemo(() => {
        const most = max === undefined ? avatars.length : Math.max(2, Math.floor(max));
        const drawn = avatars.length > most ? avatars.slice(0, most - 1) : avatars;

        return { shown: drawn, hidden: avatars.slice(drawn.length) };
      }, [avatars, max]);

      const overflowName = useMemo(() => {
        if (!hidden.length) {
          return undefined;
        }

        return typeof overflowLabel === 'function'
          ? overflowLabel(hidden.length)
          : overflowLabel ?? DEFAULT_OVERFLOW_LABEL(hidden.length);
      }, [hidden.length, overflowLabel]);
      // the "+N" names the ones it stands for, where they have names
      const hiddenNames = useMemo(
        () =>
          hidden
            .map((avatar) => avatar.props.label)
            .filter(Boolean)
            .join(', '),
        [hidden]
      );

      const ring = useMemo(
        () =>
          ringColor
            ? getColorFromMaybeString(theme, ringColor)
            : surface?.surface ?? getMainBackgroundColor(theme),
        [ringColor, surface, theme]
      );

      return (
        <ReqoreThemeProvider theme={theme} customTheme={cascadedCustomTheme}>
          <ReqoreTooltipComponent
            role='group'
            {...rest}
            Component={StyledAvatarGroup}
            ref={ref}
            tooltip={tooltip}
            className={`${className || ''} reqore-avatar-group`}
            $count={shown.length + (hidden.length ? 1 : 0)}
            $overlap={overlap ?? Math.round(diameter / 4)}
            $ring={ring}
          >
            {shown.map((avatar) => cloneElement(avatar, { size }))}
            {hidden.length ? (
              <ReqoreAvatar
                className='reqore-avatar-group-overflow'
                size={size}
                initials={`+${hidden.length}`}
                label={overflowName}
                tooltip={hiddenNames || overflowName}
              />
            ) : null}
          </ReqoreTooltipComponent>
        </ReqoreThemeProvider>
      );
    }
  )
);

ReqoreAvatarGroup.displayName = 'ReqoreAvatarGroup';

export default ReqoreAvatarGroup;
