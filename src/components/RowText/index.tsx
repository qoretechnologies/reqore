// Copyright 2026 Qore Technologies, s.r.o.
import { memo, ReactNode } from 'react';
import { css } from 'styled-components';
import { TSizes } from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import { ReqoreFlushTextTagContext } from '../../context/FlushTextTagContext';
import styled from '../../helpers/styled';
import { getTextSize } from '../../helpers/typeScale';
import { useReqoreTheme } from '../../hooks/useTheme';

/** The room a glow has before the text, above and below it: a status dot's soft glow is about 9px. */
export const ROW_TEXT_GLOW_ROOM_PX = 10;

interface IStyledRowTextStyle {
  theme: IReqoreTheme;
  $wrap: boolean;
  $size?: TSizes;
}

/* Where a row is aligned to its title's first line, the title's slot has the size of the title: with the size of the text around the row, a larger one made the
   slot's line taller than the title, and the row's icon stood above the title.

   `text-overflow: ellipsis` only works on the element that holds the words, so on one line that element is
   cut, not the slot. It is cut where it ends, so the words stop there with an ellipsis; before it, above it
   and below it a glow is drawn whole. `clip` makes nothing to scroll, as `hidden` would. */
const StyledRowText = styled.div<IStyledRowTextStyle>`
  min-width: 0;
  font-size: ${({ theme, $size }) => ($size ? `${getTextSize(theme, $size)}px` : undefined)};
  ${({ $wrap }) =>
    !$wrap &&
    css`
      flex: 1 1 auto;

      & > * {
        overflow: clip;
        overflow-clip-margin: ${ROW_TEXT_GLOW_ROOM_PX}px;
        clip-path: inset(
          -${ROW_TEXT_GLOW_ROOM_PX}px 0 -${ROW_TEXT_GLOW_ROOM_PX}px -${ROW_TEXT_GLOW_ROOM_PX}px
        );
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
        max-width: 100%;
      }
    `}
`;

export interface IReqoreRowTextProps {
  children: ReactNode;
  /** Whether the words wrap. Off, they stay on one line and end in an ellipsis. */
  wrap: boolean;
  /** The size its line takes: the title's own. Unset, the line has the size of the text around the row. */
  size?: TSizes;
}

/**
 * One line of a row's text: its label, its description or its metadata. Shared by `ReqoreEntityRow` and
 * `ReqoreSeverityRow`. A text tag in it starts where the words above it start.
 */
export const ReqoreRowText = memo(({ children, wrap, size }: IReqoreRowTextProps) => {
  const theme = useReqoreTheme();

  return (
    <ReqoreFlushTextTagContext.Provider value>
      <StyledRowText theme={theme} $wrap={wrap} $size={size}>
        {children}
      </StyledRowText>
    </ReqoreFlushTextTagContext.Provider>
  );
});

ReqoreRowText.displayName = 'ReqoreRowText';
