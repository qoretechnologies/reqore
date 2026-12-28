import React from 'react';
import styled from '../../helpers/styled';
import { PADDING_FROM_SIZE, TSizes } from '../../constants/sizes';

export type TReqoreTabsContentPadding =
  | 'horizontal'
  | 'vertical'
  | 'none'
  | 'both'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | true
  | false;

export interface IReqoreTabsContent extends React.HTMLAttributes<HTMLDivElement> {
  children?: any;
  tabId: string | number;
  padded?: TReqoreTabsContentPadding;
  size?: TSizes;
}

const StyledTabsContent = styled.div`
  display: flex;
  flex-flow: column;
  overflow: hidden;
  flex: 1;
  padding: ${({ padded, size }: IReqoreTabsContent) =>
    padded === 'none' || padded === false
      ? undefined
      : `${
          padded === 'both' || padded === true || padded === 'vertical'
            ? `${PADDING_FROM_SIZE[size]}px`
            : 0
        } ${
          padded === 'both' || padded === true || padded === 'horizontal'
            ? `${PADDING_FROM_SIZE[size]}px`
            : 0
        }`};
  padding-top: ${({ padded, size }: IReqoreTabsContent) =>
    padded === 'top' ? `${PADDING_FROM_SIZE[size]}px` : undefined};
  padding-bottom: ${({ padded, size }: IReqoreTabsContent) =>
    padded === 'bottom' ? `${PADDING_FROM_SIZE[size]}px` : undefined};
  padding-left: ${({ padded, size }: IReqoreTabsContent) =>
    padded === 'left' ? `${PADDING_FROM_SIZE[size]}px` : undefined};
  padding-right: ${({ padded, size }: IReqoreTabsContent) =>
    padded === 'right' ? `${PADDING_FROM_SIZE[size]}px` : undefined};

  /* The content still on screen while the chosen tab's is on its way (ReqoreTabs): it dims a
     moment later, so a switch that takes no time never flickers. */
  &[aria-busy='true'] {
    opacity: 0.5;
    transition: opacity 0.2s ease-out 0.15s;

    @media (prefers-reduced-motion: reduce) {
      transition: opacity 0s linear 0.15s;
    }
  }
`;

const ReqoreTabsContent = ({
  children,
  className,
  padded = true,
  size = 'normal',
  ...rest
}: IReqoreTabsContent) => (
  <StyledTabsContent
    {...rest}
    size={size}
    padded={padded}
    className={`${className || ''} reqore-tabs-content`}
  >
    {children}
  </StyledTabsContent>
);

export default ReqoreTabsContent;
