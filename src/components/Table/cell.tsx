import { lighten, rgba } from 'polished';
import { forwardRef, memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { css } from 'styled-components';
import { pick } from 'lodash';
import { IReqoreTableColumn, REQORE_TABLE_ROW_EFFECT_KEYS } from '.';
import { reqoreMedia } from '../../constants/breakpoints';
import { TSizes } from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme } from '../../constants/theme';
import {
  changeLightness,
  getOpaqueColor,
  getPanelBackgroundColor,
  getReadableColorFrom,
  getThemePanelSurface,
} from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { alignToFlexAlign } from '../../helpers/utils';
import { TABLE_CELL_HORIZONTAL_PADDING_PX } from './helpers';
import { IWithReqoreTooltip } from '../../types/global';
import ReqoreButton, { IReqoreButtonProps } from '../Button';
import { TABLE_PIN_ATTRIBUTE, pinnedEdgeShadowSelector } from './helpers';
import { getEffectWordsCss, TReqoreColor, TReqoreHexColor } from '../Effect';
import { ReqoreTooltipComponent } from '../TooltipComponent';
import { IReqoreTableCellStyle } from './row';

export interface IReqoreCustomTableBodyCellProps extends IReqoreTableBodyCellProps {}
export interface IReqoreCustomTableBodyCell extends React.FC<IReqoreCustomTableBodyCellProps> {}
export interface IReqoreTableBodyCellProps
  extends Partial<IReqoreTableColumn>,
    React.HTMLAttributes<HTMLDivElement>,
    IWithReqoreTooltip {
  children?: React.ReactNode;
  padded?: IReqoreTableColumn['cell']['padded'];
  wrap?: boolean;
  pinOffset?: number;
  pinEdge?: boolean;
  maxHeight?: number;
  size?: TSizes;
  expandHeightButtonProps?: Partial<IReqoreButtonProps>;
}

export const StyledTableCell = styled.div.withConfig({
  // `wrap` drives the cell's white-space rule and `width` its CSS width; neither is a DOM
  // attribute of a `div`.
  shouldForwardProp: omitStyleProps('wrap', 'width', 'last'),
})<IReqoreTableCellStyle>`
  ${({ width, minWidth, maxWidth, grow }) =>
    css`
      width: ${width}px;
      /* the column's own floor, never its content's: a long value does not widen a column given a width */
      min-width: ${minWidth ?? 0}px;
      max-width: ${maxWidth}px;

      flex-grow: ${grow || (width ? undefined : 1)};
    `}

  ${({
    theme,
    align,
    interactive,
    interactiveCell,
    intent,
    size,
    flat,
    last,
    striped,
    pinnedSurface,
    even,
    selected,
    selectedIntent,
    disabled,
    hovered,
    padded,
    wrap,
    pin,
    pinOffset,
    pinEdge,
    maxHeight,
    $actions,
  }: IReqoreTableCellStyle) => {
    const getOriginalBackgroundColor = () => {
      let color = theme.main;
      // Is there any intent
      if (intent || (selected && selectedIntent)) {
        color = theme.intents[intent || selectedIntent];
      }

      return color;
    };

    const getBackgroundColor = (): TReqoreColor => {
      const color = getOriginalBackgroundColor();
      let opacity = 0;
      // Is there any intent
      if (intent || (selected && selectedIntent)) {
        opacity += 0.02;
      }
      // Is the table striped and this row odd
      if (striped && !even) {
        opacity += 0.05;
      }
      // Is this row selected
      if (selected) {
        opacity += 0.02;
      }
      // Is this row hovered
      if (hovered) {
        opacity += 0.08;
      }

      // At rest a pinned cell is 'transparent' like any other: its opaque paint
      // comes from `pinnedBackground` below, which lays the SAME surface the
      // table sits on under it. It used to return `theme.main` here, which was
      // then washed to 30% and layered over the panel surface — so every pinned
      // column sat a step darker than its neighbours, at rest, for no reason a
      // reader could see.
      if (opacity === 0) {
        return 'transparent';
      }

      return changeLightness(color, opacity);
    };

    const backgroundColor = getBackgroundColor();
    // A table is drawn inside a panel; with `theme.panel` named, an untinted row sits on that
    // surface and its line is the panel's hairline.
    const themedPanel = getThemePanelSurface(theme);
    const displayedBackgroundColor =
      backgroundColor === 'transparent'
        ? getPanelBackgroundColor(theme)
        : (rgba(backgroundColor, 0.3) as TReqoreHexColor);
    const cellBorderColor =
      backgroundColor === 'transparent' && themedPanel?.border
        ? themedPanel.border
        : changeLightness(displayedBackgroundColor, 0.1);

    // Pinned cells need an opaque paint so non-pinned cells scrolling underneath don't show
    // through. We layer the semi-transparent displayed color over the surface a table is
    // drawn on — a panel's — so at rest a pinned cell is indistinguishable from its neighbours.
    // The surface is the table's own when it names one (`pinnedSurface`: a table on the page),
    // and a row at rest shows that surface alone, never the panel's under it. It is drawn opaque
    // even when the theme's main is translucent (a card's custom theme): a translucent base let
    // the cells scrolling under it show through.
    const pinnedSurfaceColor = getOpaqueColor(pinnedSurface ?? getPanelBackgroundColor(theme));
    const pinnedBackground = pin
      ? backgroundColor === 'transparent' && pinnedSurface
        ? pinnedSurfaceColor
        : `linear-gradient(${displayedBackgroundColor}, ${displayedBackgroundColor}), ${pinnedSurfaceColor}`
      : undefined;

    return css`
      box-sizing: border-box;
      display: flex;
      align-items: ${maxHeight ? 'flex-start' : 'center'};
      justify-content: ${align ? alignToFlexAlign(align) : 'flex-start'};
      flex-shrink: 0;
      align-self: stretch;
      border-bottom: ${!flat && !last ? '1px solid ' : undefined};

      /* \`!!\`: a height of 0, no limit, was printed as it is, and the browser dropped the rule after it */
      ${!!maxHeight &&
      css`
        position: relative;
        max-height: ${maxHeight}px;
        overflow: hidden;
      `}

      /* Each side is a length, never \`undefined\`: \`padding: undefined 10px\` drops to
         \`padding: 10px\`, so a \`padded: 'horizontal'\` cell got 10px top and bottom too and
         clipped its text once the line was taller than the 12px left between them. */
      padding: ${!padded || padded === 'both' || padded === 'vertical' ? (wrap ? '6px' : '0') : '0'}
        ${
          !padded || padded === 'both' || padded === 'horizontal'
            ? `${TABLE_CELL_HORIZONTAL_PADDING_PX}px`
            : '0'
        };
      font-size: ${getTextSize(theme, size)}px;
      background: ${pinnedBackground ??
      (backgroundColor === 'transparent' ? 'transparent' : displayedBackgroundColor)};
      color: ${getReadableColorFrom(getOriginalBackgroundColor(), !hovered)};
      border-color: ${cellBorderColor};
      transition: background-color 0.2s ease-out;
      /* A pinned cell stays opaque on a disabled row: the cells scrolling under it would show through
         a cell at 20% (a disabled row's text ran under its actions column). Its content is dimmed
         instead, by its own paint laid over it at 80%, which is what 20% over that paint looked like.
         A cell of actions is not dimmed: its buttons are disabled, and say so in the disabled look. */
      opacity: ${disabled && !pin && !$actions ? 0.2 : 1};
      pointer-events: ${disabled ? 'none' : undefined};

      ${disabled &&
      pin &&
      !$actions &&
      css`
        &::before {
          content: '';
          position: absolute;
          inset: 0;
          background: inherit;
          opacity: 0.8;
          pointer-events: none;
          z-index: 1;
        }
      `}
      cursor: ${interactive || interactiveCell ? 'pointer' : 'default'};

      ${pin &&
      css`
        position: sticky;
        ${pin === 'left' ? `left: ${pinOffset || 0}px;` : `right: ${pinOffset || 0}px;`}
        z-index: 2;
        ${pinEdge &&
        css`
          /* Use a pseudo-element instead of box-shadow so the shadow is strictly bounded to
             the cell's height — a blurred box-shadow bleeds vertically and stacks across
             neighboring pinned cells, producing dark bands between rows.

             Drawn only while a column really is hidden under this edge (the body marks
             its scroll containers, see TABLE_OVERFLOW_ATTRIBUTE): a table whose columns
             all fit has nothing to announce, and a permanent dark band beside the
             actions column was the one thing that made a pinned column look different. */
          &::after {
            content: '';
            position: absolute;
            top: 0;
            bottom: 0;
            width: 12px;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.12s ease;
            ${pin === 'left' ? 'right: -12px;' : 'left: -12px;'}
            background: linear-gradient(
              to ${pin === 'left' ? 'right' : 'left'},
              rgba(0, 0, 0, 0.35),
              rgba(0, 0, 0, 0)
            );
          }
          ${pinnedEdgeShadowSelector(pin)} {
            opacity: 1;
          }
        `}
      `}

      ${interactive &&
      css`
        /* A row that does something on a click says so under the pointer: the whole row lights,
           the way a cell with its own click already did. Row hover was dropped with the row's
           hover STATE (a re-render per mouse move); it is plain CSS on the row now, free.
           Only a pointer that hovers: a finger's tap leaves \`:hover\` on the row it touched, and
           a lit row that stays lit after the finger is gone says nothing.
           \`&&\`, not \`&\`: styled-components turns a lone \`&\` after the start of a selector into
           the class EVERY cell shares, so this cell's colour lit every cell of a hovered row (a
           red row, from one clickable cell in the danger intent). \`&&\` is this cell's own class. */
        @media ${reqoreMedia.hover} {
          .reqore-table-row:hover > && {
            ${pin
              ? css`
                  background: linear-gradient(
                      ${lighten(0.1, displayedBackgroundColor)},
                      ${lighten(0.1, displayedBackgroundColor)}
                    ),
                    ${getPanelBackgroundColor(theme)};
                `
              : css`
                  background-color: ${lighten(0.1, displayedBackgroundColor)};
                `}
          }
        }
      `}

      ${interactiveCell &&
      css`
        @media ${reqoreMedia.hover} {
          &:hover {
            /* Pinned cells rely on the layered background shorthand for their opaque base —
               overriding just background-color would lose the opaque base and let the non-pinned
               cells scrolling underneath show through on hover. */
            ${pin
              ? css`
                  background: linear-gradient(
                      ${lighten(0.1, displayedBackgroundColor)},
                      ${lighten(0.1, displayedBackgroundColor)}
                    ),
                    ${getOpaqueColor(getPanelBackgroundColor(theme))};
                `
              : css`
                  background-color: ${lighten(0.1, displayedBackgroundColor)};
                `}
          }
        }
      `}

      /* ------------------------------------------------------------------
         A cell contains what it is given.

         These rules used to name p.reqore-table-text — the paragraph the
         table's own 'text' / 'number' / 'time-ago' cell renderers produce — so
         they reached exactly the content the table had written itself.
         Everything else got nothing: the 'title' renderer (a heading), the
         'tag' renderer, and every element a caller's own cell content function
         returns, which is how a real table fills a cell. Those elements laid
         themselves out at their natural size, and since a body row is drawn at
         ONE height — decided before any of this is laid out, because a
         virtualised list has to know it up front — a paragraph of prose simply
         painted over the rows beneath it. Two and three descriptions
         overprinted each other and none of them could be read.

         So the rules are about the cell's content, whatever that content is:

         - min-width 0, because a flex item's automatic minimum size is its
           MIN-CONTENT width, which for one long unbreakable token (a URL, an
           id) is the whole token. That minimum beats max-width, which is why
           capping a link's width at the call site did not hold it: the address
           of one row printed across the next column's chips.
         - max-width and max-height of 100%, so the content is bounded by the
           box it is in, on both axes, whatever it is.
         - and, when the cell does not wrap, one line ending in an ellipsis.

         Wrapping is the other honest answer: wrap turns virtualisation off (see
         IReqoreTableProps), every row is then drawn at the height of its own
         content, and the whole value is on screen instead of a line of it. A
         wrapped cell still needs a break opportunity inside a long token, or it
         overflows sideways for the same reason as above. ----------------- */
      > * {
        min-width: 0;
        max-width: 100%;
      }

      ${!maxHeight &&
      css`
        /* Bound the content to the cell's own height.

           Left to a cell that clips itself — the maxHeight clamp above — this
           would take its job away rather than help: that clamp shows a Show
           more button, and it knows to show it by asking whether its content is
           TALLER than it is. Content pre-shrunk to fit is content with nothing
           more to show, so the button never appeared and the rest of the value
           became unreachable.

           Everywhere else the bound is what holds a cell's content to its row.
           It is inert while wrapping does what it says, because the row is then
           as tall as its tallest cell and that cell's content is already
           exactly that tall. It bites where wrapping CANNOT make the row taller
           — wrap together with an explicit virtualized, which the table warns
           about — and in the ordinary case below, where it holds anything the
           ellipsis does not reach: a group of chips that wrapped, an image. */
        > * {
          max-height: 100%;
          overflow: hidden;
        }
      `}

      ${wrap
        ? css`
            > * {
              word-break: break-word;
              overflow-wrap: anywhere;
            }

            p.reqore-table-text {
              white-space: normal;
            }
          `
        : css`
            > * {
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
            }
          `}

      /* A group leaves room for a glow before it, above and below: a status dot at its start has a soft
         one past the group's box, and it was cut square. The cell's side padding is that room. After it
         the group is cut where it ends, so long words stop short of the next column as they did; the row
         clips above and below. */
      ${!maxHeight &&
      (!padded || padded === 'both' || padded === 'horizontal') &&
      css`
        > .reqore-control-group {
          overflow: clip;
          overflow-clip-margin: ${TABLE_CELL_HORIZONTAL_PADDING_PX}px;
          clip-path: inset(
            -${TABLE_CELL_HORIZONTAL_PADDING_PX}px 0 -${TABLE_CELL_HORIZONTAL_PADDING_PX}px
              -${TABLE_CELL_HORIZONTAL_PADDING_PX}px
          );
        }
      `}

      p.reqore-table-text {
        margin: 0;
        padding: 0;
      }
    `;
  }}

  ${({ $rowEffect, $actions, pin, disabled, theme }: IReqoreTableCellStyle) => {
    /* The row's `_effect`, on the cell's words: what its content does not set itself it takes from
       the cell, and a strike or a dimming reaches all of it. A cell of actions keeps its buttons as
       they are, as an enabled button is never drawn dim. A pinned cell stays opaque, as on a
       disabled row, its content dimmed by its own paint laid over it; a disabled row is dimmed
       already. */
    if (!$rowEffect || $actions || !theme) {
      return undefined;
    }

    const { opacity, ...words } = pick($rowEffect, REQORE_TABLE_ROW_EFFECT_KEYS);
    const dims = !disabled && opacity !== undefined && opacity < 1;

    return css`
      ${getEffectWordsCss(words, theme)}

      ${dims && !pin
        ? css`
            opacity: ${opacity};
          `
        : undefined}

      ${dims && pin
        ? css`
            &::before {
              content: '';
              position: absolute;
              inset: 0;
              background: inherit;
              opacity: ${1 - opacity};
              pointer-events: none;
              z-index: 1;
            }
          `
        : undefined}
    `;
  }}
`;

const StyledCellExpandOverlay = styled.div<{
  theme: IReqoreTheme;
}>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 4px 6px;
  pointer-events: none;
  z-index: 1;
  height: 36px;
  background: ${({ theme }) =>
    `linear-gradient(to bottom, ${rgba(theme.main, 0)} 0%, ${theme.main} 80%)`};

  > * {
    pointer-events: auto;
  }
`;

export const ReqoreTableBodyCell = memo(
  forwardRef<HTMLDivElement, IReqoreTableBodyCellProps>(
    (props: IReqoreTableBodyCellProps, ref) => {
      const { expandHeightButtonProps, ...cellStyleProps } = props;
      const { maxHeight, children, size } = cellStyleProps;
      const [expanded, setExpanded] = useState(false);
      const [isOverflowing, setIsOverflowing] = useState(false);
      const localRef = useRef<HTMLDivElement | null>(null);

      const setRefs = useCallback(
        (el: HTMLDivElement | null) => {
          localRef.current = el;
          if (typeof ref === 'function') {
            ref(el);
          } else if (ref) {
            (ref as React.MutableRefObject<HTMLDivElement | null>).current = el;
          }
        },
        [ref]
      );

      // Expansion is a one-way action, so once expanded the overlay hides and the cell grows
      // naturally — no need to keep measuring.
      useLayoutEffect(() => {
        if (!maxHeight || expanded) {
          setIsOverflowing(false);
          return undefined;
        }
        const el = localRef.current;
        if (!el) {
          return undefined;
        }

        const check = () => {
          setIsOverflowing(el.scrollHeight > el.clientHeight + 1);
        };

        check();
        const observer = new ResizeObserver(check);
        observer.observe(el);
        return () => observer.disconnect();
      }, [maxHeight, expanded, children]);

      const effectiveMaxHeight = expanded ? undefined : maxHeight;
      const showOverlay = !!maxHeight && !expanded && isOverflowing;

      return (
        <ReqoreTooltipComponent
          Component={StyledTableCell}
          {...cellStyleProps}
          {...{ [TABLE_PIN_ATTRIBUTE]: cellStyleProps.pin }}
          maxHeight={effectiveMaxHeight}
          ref={setRefs}
        >
          {children}
          {showOverlay && (
            <StyledCellExpandOverlay
              className='reqore-table-cell-expand'
              onClick={(e) => e.stopPropagation()}
            >
              <ReqoreButton
                compact
                size={size === 'micro' || size === 'tiny' ? 'tiny' : 'small'}
                rightIcon='ArrowDownSLine'
                {...expandHeightButtonProps}
                onClick={(e) => {
                  e.stopPropagation();
                  expandHeightButtonProps?.onClick?.(e);
                  setExpanded(true);
                }}
              >
                {expandHeightButtonProps?.children ?? 'Show more'}
              </ReqoreButton>
            </StyledCellExpandOverlay>
          )}
        </ReqoreTooltipComponent>
      );
    }
  )
);
