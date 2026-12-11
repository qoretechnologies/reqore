import React, { forwardRef } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import { IReqoreTheme } from '../../constants/theme';
import styled, { omitStyleProps } from '../../helpers/styled';
import { changeLightness, getMainColor } from '../../helpers/colors';
import {
  ActiveIconScale,
  DisabledElement,
  InactiveIconScale,
  ScaleIconOnHover,
} from '../../styles';

export interface IReqoreNavbarItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: any;
  interactive?: boolean;
  type?: 'header' | 'footer';
  disabled?: boolean;
  active?: boolean;
  theme?: IReqoreTheme;
}

export interface IReqoreNavbarItemStyle extends IReqoreNavbarItemProps {
  theme?: IReqoreTheme;
}

// The navbar's `type` (`header` / `footer`) picks its theme; it is not the element's `type`.
const StyledNavbarItem = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('type'),
})<IReqoreNavbarItemStyle>`
  height: 100%;
  min-width: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  color: inherit;
  background-color: ${({ theme, active, type }) =>
    active && (theme[type]?.hoverColor || changeLightness(getMainColor(theme, type), 0.05))};

  ${InactiveIconScale}

  ${({ active }: IReqoreNavbarItemStyle) => {
    if (active) {
      return css`
        ${ActiveIconScale}
      `;
    }

    return undefined;
  }}

  ${({ interactive, theme, type }: IReqoreNavbarItemStyle) => {
    if (interactive) {
      return css`
        transition: background-color 0.2s ease-out;
        cursor: pointer;
        @media ${reqoreMedia.hover} {
          &:hover {
            background-color: ${theme[type]?.hoverColor ||
            changeLightness(getMainColor(theme, type), 0.05)};
          }
        }
        ${ScaleIconOnHover}
      `;
    }

    return undefined;
  }}

  opacity: ${({ disabled }) => disabled && 0.3};

  ${({ disabled }) =>
    disabled &&
    css`
      ${DisabledElement}
    `}
`;

const ReqoreNavbarItem = forwardRef<HTMLDivElement, IReqoreNavbarItemProps>(
  (
    { interactive, children, type, disabled, active, ...rest }: IReqoreNavbarItemProps,
    ref: any
  ) => (
    <StyledNavbarItem
      {...rest}
      className={`${rest.className || ''} reqore-navbar-item`}
      interactive={interactive || !!rest.onClick}
      disabled={disabled}
      active={active}
      type={type}
      ref={ref}
    >
      {children}
    </StyledNavbarItem>
  )
);

export default ReqoreNavbarItem;
