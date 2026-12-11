import { Resizable, ResizableProps } from 're-resizable';
import React, { forwardRef, memo, useCallback, useMemo } from 'react';
import { css } from 'styled-components';
import { ReqoreErrorBoundary } from '../..';
import { HALF_PADDING_FROM_SIZE, RADIUS_FROM_SIZE } from '../../constants/sizes';
import { IReqoreCustomTheme, IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import ReqoreThemeProvider from '../../containers/ThemeProvider';
import { changeLightness, getPanelBackgroundColor } from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { useCloneThroughFragments } from '../../hooks/useCloneThroughFragments';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useScrollFade } from '../../hooks/useScrollFade';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  IReqoreComponent,
  IWithReqoreEffect,
  IWithReqoreMinimal,
  IWithReqoreSize,
  IWithReqoreSkeleton,
  IWithReqoreTransparent,
} from '../../types/global';
import ReqoreControlGroup, { IReqoreControlGroupProps } from '../ControlGroup';
import { StyledEffect } from '../Effect';
import { ReqoreSkeleton } from '../Skeleton';

export interface IReqoreMenuProps
  extends IReqoreComponent,
    IWithReqoreMinimal,
    IWithReqoreTransparent,
    IWithReqoreSize,
    IWithReqoreSkeleton,
    IWithReqoreEffect,
    React.HTMLAttributes<HTMLDivElement> {
  children: any;
  position?: 'left' | 'right';
  width?: string;
  maxHeight?: string;
  customTheme?: IReqoreCustomTheme;
  intent?: TReqoreIntent;
  wrapText?: boolean;
  flat?: boolean;
  rounded?: boolean;
  padded?: boolean;
  itemGap?: IReqoreControlGroupProps['gapSize'];
  resizable?: Omit<ResizableProps, 'enable'> & {
    enable?: { left?: boolean; right?: boolean };
  };
  showResizableBorder?: boolean;
}

/** How far a menu's rows fade out at its top edge once they are scrolled past it, in px. */
const MENU_TOP_FADE = 16;
/** The first pixels of the fade show nothing: a sliver of a cut row there read as broken text. */
const MENU_TOP_CLEAR = 4;

export interface IReqoreMenuStyle extends IReqoreMenuProps {
  theme: IReqoreTheme;
}

/* Rendered as re-resizable's `Resizable` when the menu is resizable, which writes every prop it
   does not know onto its `div`: the menu's styling flags stop here. Resizable's own props
   (`size`, `minWidth`, `maxHeight`, …) still pass. */
const StyledReqoreMenu = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    '_size',
    'fill',
    'fixed',
    'flat',
    'fluid',
    'isResizableLeft',
    'isResizableRight',
    'minimal',
    'padded',
    'position',
    'rounded',
    'showResizableBorder',
    'spaceBetween',
    'stack',
    'transparent',
    'width'
  ),
})<IReqoreMenuStyle>`
  width: ${({ width }) => width || undefined};
  min-width: ${({ width }) => (width ? undefined : '160px')};
  padding: ${({ padded = true, _size }) =>
    padded ? `${HALF_PADDING_FROM_SIZE[_size]}px` : undefined};
  max-height: ${({ maxHeight }) => maxHeight || undefined};
  /* When the menu is height-capped it becomes independently scrollable; keep
     that scroll from chaining to the page/popover behind it. */
  overscroll-behavior: ${({ maxHeight }) => (maxHeight ? 'contain' : undefined)};
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-flow: column nowrap;
  /* A transparent menu's rows scrolled past its top edge fade out there. Nothing marks that edge, so
     the row it cut read as drawn under whatever sits above the menu: a dropdown level's path, its
     back button, its search. Only the top, which shows once the reader has scrolled; the bottom
     keeps its plain edge. A mask, not a colour laid over the rows, so it fits whatever surface the
     menu is on. A menu with a background of its own is a card whose edge already shows, and a mask
     would fade that background too, so it keeps its plain edge. A row the browser scrolls to (a
     focus) stops below the fade. */
  ${({ transparent }) =>
    transparent &&
    css`
      scroll-padding-top: ${MENU_TOP_FADE}px;

      &.reqore-menu-fade-top {
        mask-image: linear-gradient(to bottom, transparent ${MENU_TOP_CLEAR}px, #000 ${MENU_TOP_FADE}px);
      }
    `}

  background-color: ${({ theme, transparent }) =>
    transparent ? 'transparent' : getPanelBackgroundColor(theme)};
  border-radius: ${({ rounded, _size }) => (rounded ? `${RADIUS_FROM_SIZE[_size]}px` : `0`)};

  ${({ theme, position, _size, padded, isResizableLeft, showResizableBorder }) =>
    position === 'right' || (isResizableLeft && showResizableBorder)
      ? css`
          border-left: 1px ${isResizableLeft && showResizableBorder ? 'dashed' : 'solid'}
            ${changeLightness(theme.main, 0.05)};
          padding-left: ${!padded ? `${HALF_PADDING_FROM_SIZE[_size]}px` : undefined};
        `
      : undefined}

  ${({ theme, position, _size, padded, isResizableRight, showResizableBorder }) =>
    position === 'left' || (isResizableRight && showResizableBorder)
      ? css`
          border-right: 1px ${isResizableRight && showResizableBorder ? 'dashed' : 'solid'}
            ${changeLightness(theme.main, 0.05)};
          padding-right: ${!padded ? `${HALF_PADDING_FROM_SIZE[_size]}px` : undefined};
        `
      : undefined}
`;

const ReqoreMenu = memo(
  forwardRef<HTMLDivElement, IReqoreMenuProps>(
    (
      {
        children,
        position,
        customTheme,
        intent,
        wrapText,
        flat = true,
        minimal,
        size = 'normal',
        itemGap,
        resizable,
        skeleton,
        closePopover,
        errorBoundaryOptions,
        ...rest
      }: IReqoreMenuProps,
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent);
      const { setRef, targetRef } = useCombinedRefs(ref);
      // which edges have rows past them, carried as classes (see `useScrollFade`); only the top is drawn
      useScrollFade({
        scrollRef: targetRef,
        axis: 'y',
        enabled: !!rest.transparent,
        startClassName: 'reqore-menu-fade-top',
        endClassName: 'reqore-menu-more-below',
      });
      // one callback for the menu's life: the element a resizable menu is drawn in is the one handed on
      const handleMenuRef = useCallback(
        (curRef) => {
          setRef(curRef?.resizable ?? curRef);
        },
        [setRef]
      );
      // The menu's props go to the components in it (items, dividers, sections, groups), never to a plain
      // DOM element: a div takes none of them, and React warns about each one that reaches the DOM.
      const { clone } = useCloneThroughFragments((props, _reactIndex, _realIndex, childType) =>
        typeof childType === 'string'
          ? {}
          : {
              customTheme: props?.customTheme || customTheme,
              wrap: 'wrap' in (props || {}) ? props.wrap : wrapText,
              flat: 'flat' in (props || {}) ? props.flat : flat,
              minimal: 'minimal' in (props || {}) ? props.minimal : minimal,
              size: 'size' in (props || {}) ? props.size : size,
              closePopover,
            }
      );

      const style = useMemo(() => ({ minHeight: '0', flex: '1 1 auto' }), []);

      return (
        <ReqoreErrorBoundary {...errorBoundaryOptions}>
          <ReqoreThemeProvider theme={theme} customTheme={customTheme}>
            <StyledReqoreMenu
              {...rest}
              {...resizable}
              as={!!resizable ? Resizable : 'div'}
              isResizableRight={resizable?.enable?.right}
              isResizableLeft={resizable?.enable?.left}
              flat={flat}
              position={position}
              _size={size}
              className={`${rest.className || ''} reqore-menu`}
              theme={theme}
              ref={handleMenuRef}
            >
              <ReqoreControlGroup vertical gapSize={itemGap} fluid style={style}>
                {skeleton
                  ? React.Children.map(children, (_child, index) => (
                      <ReqoreSkeleton key={index} size={size} width='100%' />
                    ))
                  : clone(children)}
              </ReqoreControlGroup>
            </StyledReqoreMenu>
          </ReqoreThemeProvider>
        </ReqoreErrorBoundary>
      );
    }
  )
);

export default ReqoreMenu;
