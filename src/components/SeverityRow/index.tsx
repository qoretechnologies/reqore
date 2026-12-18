import { rgba } from 'polished';
import { forwardRef, memo, useMemo } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled, { omitStyleProps, REQORE_CONTROL_GROUP_CHILD_PROPS } from '../../helpers/styled';
import { PADDING_FROM_SIZE, RADIUS_FROM_SIZE, TOUCH_TARGET_PX, TSizes } from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getMainBackgroundColor,
  getPanelHairlineColor,
  getReadableColorOnFill,
  getSecondaryTextEffect,
} from '../../helpers/colors';
import {
  getOneLessSize,
  resolvePadding,
  TReqorePadded,
  withStoppedPropagation,
} from '../../helpers/utils';
import {
  SEVERITY_ROW_NARROW_BREAKPOINT_PX,
  useNarrowContainer,
} from '../../hooks/useNarrowContainer';
import { useReqoreTheme } from '../../hooks/useTheme';
import { DisabledElement, RaisedElement } from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreSize,
  IWithReqoreTooltip,
} from '../../types/global';
import ReqoreButton, { ButtonBadge, IReqoreButtonProps, TReqoreBadge } from '../Button';
import ReqoreControlGroup from '../ControlGroup';
import { IReqoreEffect, StyledEffect } from '../Effect';
import { getTextSize } from '../../helpers/typeScale';
import { getReqoreTextElement, ReqoreP } from '../Paragraph';
import { ReqoreSpan } from '../Span';
import ReqoreRowActionsMenu, {
  getCompactRowAction,
  IReqoreRowActionDestructive,
  isDestructiveRowAction,
  ownLineRowActionProps,
  getRowActionLabel,
  hasRowActionLabel,
  IReqoreRowActionShortLabel,
  rowLabelText,
  TReqoreNarrowRowActions,
} from '../RowActionsMenu';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreSeverityRowAction
  extends Omit<IReqoreButtonProps, 'children'>,
    IReqoreRowActionShortLabel,
    IReqoreRowActionDestructive {
  /** Visible button label. */
  label?: string;
}

export interface IReqoreSeverityRowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    IReqoreDisabled,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreEffect,
    IWithReqoreFlat,
    IWithReqoreFluid,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /** Primary line — e.g. "Payment Processing · stripe-webhook-receiver". */
  label: React.ReactNode;
  /**
   * Secondary line — e.g. "Avg duration 4.7s exceeded 3.5s threshold · just now".
   *
   * Text, inline content or blocks (a `ReqoreP`, a list, a `ReqoreControlGroup`): it is drawn in
   * a block container with the description's typography, not in a paragraph, which could not
   * hold a block.
   */
  description?: React.ReactNode;
  /** Optional inline content rendered before the label (e.g. severity Tag). */
  leading?: React.ReactNode;
  /** Badge(s) shown next to the label, identical to other Reqore components. */
  badge?: TReqoreBadge | TReqoreBadge[];
  /** Right-side action buttons (Investigate / Dismiss). */
  actions?: IReqoreSeverityRowAction[];
  /**
   * How two or more actions are shown when the row is narrow (below 640px of its container):
   * `'stack'` (default) keeps them under the label: side by side, each as wide as its label and onto another
   * line only where they do not fit, while the container is wider than a phone; one to a line, each the row's
   * width, where it is a phone's width or narrower (480px). A severity row is a callout, and its actions
   * (Investigate, Try again) are the response it asks for, so they stay in sight, together; `'row'`
   * keeps them under the label as a row of buttons; `'menu'`, opted into, folds them into one menu button at
   * the end of the label's line, for a list of rows that should not grow by a line per action. See
   * `TReqoreNarrowRowActions`. A single action stays a button at the end of the label's line while the
   * container is wider than a phone (`data-actions='end'`, saying its `shortLabel` there, see
   * `getCompactRowAction`) — with `'stack'` only under a fine pointer, so a touch screen still gets it under the
   * label. Where the container is a phone's width or narrower it is a button under the label, the row's width.
   */
  narrowActions?: TReqoreNarrowRowActions;
  /**
   * Where the leading tag and the trailing actions sit against the label and the description: `'center'`
   * (default) on the row's middle, or `'start'` on the label's line, for a row whose description runs to
   * several lines (as `ReqoreEntityRow`'s). The severity strip spans the row either way.
   */
  verticalAlign?: 'center' | 'start';
  /** What the menu button of `narrowActions='menu'` is called (its accessible name and tooltip). */
  actionsMenuLabel?: string;
  /** Hide the intent-tinted background. Mirrors `transparent` on other components. */
  transparent?: boolean;
  /** Show the colored severity strip on the left edge. Default `true`. */
  showStrip?: boolean;
  /**
   * Keep the strip's column when the row has neither a strip (`showStrip={false}`) nor a
   * `leading` mark. Default `true`: the label starts where a striped row's does, so rows with and
   * without a strip line up in one list. `false` drops the empty column, so the label starts at
   * the row's padding — for a list whose rows never carry a strip, where the column is 20px of
   * nothing before every label.
   */
  stripGutter?: boolean;
  /** Rounded corners on the row. Default `true`. */
  rounded?: boolean;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow.
   * Best paired with `flat={true}` (no border) since a border already provides
   * surface definition; the highlight is suppressed when `flat={false}`.
   */
  raised?: boolean;
  /** Effect applied to the label text. */
  labelEffect?: IReqoreEffect;
  /** Effect applied to the description text. */
  descriptionEffect?: IReqoreEffect;
  /**
   * Whether the description wraps when it overflows.
   * - `true` (default): wrap to multiple lines
   * - `false`: single line with ellipsis
   */
  wrap?: boolean;
  /**
   * Controls which axes receive the row's outer padding.
   * - `true` (default): padding on both axes
   * - `false`: no padding (e.g. when nested inside another padded surface)
   * - `'horizontal'`: only left/right padding
   * - `'vertical'`: only top/bottom padding
   */
  padded?: TReqorePadded;
  /**
   * Size of the row's outer padding. Defaults to `size`. Use this to scale
   * the padding independently from the row's text scale.
   */
  paddingSize?: TSizes;
}

interface IStyledRowProps {
  theme: IReqoreTheme;
  $intent?: TReqoreIntent;
  $transparent?: boolean;
  size: TSizes;
  $fluid?: boolean;
  flat?: boolean;
  $clickable?: boolean;
  rounded?: boolean;
  disabled?: boolean;
  $raised?: boolean;
  $padded: TReqorePadded;
  $paddingSize: TSizes;
  $verticalAlign: 'center' | 'start';
}

const stripColorFor = (theme: IReqoreTheme, intent?: TReqoreIntent) =>
  intent ? theme.intents[intent] : changeLightness(getMainBackgroundColor(theme), 0.16);

const tintedBgFor = (theme: IReqoreTheme, intent?: TReqoreIntent) =>
  intent
    ? rgba(theme.intents[intent], 0.06)
    : rgba(changeLightness(getMainBackgroundColor(theme), 0.04), 1);

/* Container that measures its own width via a ResizeObserver and stamps
   `data-narrow="true"` on the row when the container's inline size drops
   below the wrap breakpoint. Delivers the same "actions wrap under
   label on narrow containers" behaviour a CSS container query would —
   without depending on styled-components 5.3.11's stylis 4.0.13
   handling of `@container`, which we confirmed via a CI debug pass
   silently no-ops (the rule emits to the DOM but never matches, even
   when the container is correctly registered with `container-type:
   inline-size` and its width falls under the threshold). Plain
   attribute selectors on the row are bulletproof and match every
   browser Reqore ships to.

   `width` follows the row's `fluid` prop so a `fluid={false}` row
   nested in a flex parent still shrinks to content — the observer sees
   the shrunk width and updates the attribute accordingly. */
const StyledContainer = styled.div<{ $fluid: boolean }>`
  width: ${({ $fluid }) => ($fluid ? '100%' : 'auto')};
`;

/** Width of the coloured severity strip on the row's left edge. Constant
 *  across sizes so the marker reads at the same visual weight regardless
 *  of the row's text scale. Referenced by the grid template (wide and
 *  narrow), and by the aria-hidden placeholder rendered when the strip
 *  is suppressed via `showStrip={false}` so the grid geometry stays
 *  identical. */
const STRIP_WIDTH_PX = 4;

// Its styling flags, and the layout flags a containing `ReqoreControlGroup` hands it, are not
// its element's (nor a component it is rendered `as`). `disabled` still reaches an element that
// has it, when the component is rendered `as` one (see `omitStyleProps`).
const StyledRow = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    'disabled',
    'inheritCustomTheme',
    'radiusSize',
    ...REQORE_CONTROL_GROUP_CHILD_PROPS
  ),
})<IStyledRowProps>`
  display: grid;
  grid-template-columns: ${STRIP_WIDTH_PX}px 1fr auto;
  gap: ${({ size }) => PADDING_FROM_SIZE[size] * 2}px;
  padding: ${({ $padded, $paddingSize }) =>
    resolvePadding({
      padded: $padded,
      paddingSize: $paddingSize,
      verticalMultiplier: 2,
      horizontalMultiplier: 3,
    })};
  border-radius: ${({ rounded, size }) => (rounded ? `${RADIUS_FROM_SIZE[size]}px` : '0')};
  background-color: ${({ theme, $intent, $transparent }) =>
    $transparent ? 'transparent' : tintedBgFor(theme, $intent)};
  border: ${({ flat, theme, $intent }) =>
    flat
      ? 'none'
      : `1px solid ${changeLightness(
          $intent ? theme.intents[$intent] : getMainBackgroundColor(theme),
          0.08
        )}`};
  align-items: ${({ $verticalAlign }) => $verticalAlign};
  width: ${({ $fluid }) => ($fluid ? '100%' : 'auto')};
  // an intent's tint or a transparent row paints none of the theme's main under its words
  color: ${({ theme, $intent, $transparent }) =>
    getReadableColorOnFill(theme, true, !$intent && !$transparent)};
  transition: background-color 0.15s ease-out;

  /* Narrow-container layout — driven by a data-narrow attribute
     stamped on the row by a ResizeObserver on the wrapper. See the
     StyledContainer docstring for why we don't use CSS container
     queries here.

     row-gap is deliberately tighter than the (horizontal) column gap:
     when the actions wrap under the label the row already has extra
     visual breathing room from the description above it, so a full
     column-gap between description and buttons reads as a dead band.
     Uses PADDING_FROM_SIZE[size] directly (half the column gap) so it
     scales with the row's size scale. */
  &[data-narrow='true'] {
    grid-template-columns: ${STRIP_WIDTH_PX}px 1fr;
    grid-auto-rows: max-content;
    row-gap: ${({ size }) => PADDING_FROM_SIZE[size]}px;
  }
  &[data-narrow='true'] > .reqore-severity-row-actions {
    grid-column: 2 / -1;
    grid-row: 2;
    max-width: 100%;
    justify-content: flex-start;
  }

  /* Narrow, the actions stack under the label, one to a line (each the row's width in a phone-width container), with its label
     whole: kept on one line that does not wrap, two labelled actions reached past the row on
     a phone. An icon's tooltip is its label there, and a finger gets a target it can hit. */
  @media (pointer: coarse) {
    &[data-narrow='true'] > .reqore-severity-row-actions > .reqore-button {
      min-height: ${TOUCH_TARGET_PX}px;
    }
  }

  /* Narrow, two or more actions are one menu button at the end of the label's line, not
     a line each under it: the label keeps its width, and a list of rows does not grow by a line per
     action. A row of that mode with one action keeps it there too, as a button of its own ('end'): under the
     label it was a line of its own for one button, where a row with more had none. */
  &[data-narrow='true'][data-actions='menu'],
  &[data-narrow='true'][data-actions='end'] {
    grid-template-columns: ${STRIP_WIDTH_PX}px 1fr auto;
  }
  /* A row without a strip whose \`leading\` mark (a status dot) takes the strip's column: the mark
     sits in the gutter, level with the label's first line, and the label and description wrap
     beside it. It used to be the first item of the label's WRAPPING line, so a label too long for
     the rest of that line moved down whole and left the mark alone on a line of its own. */
  &[data-leading-column='true'] {
    grid-template-columns: auto 1fr auto;
  }
  &[data-leading-column='true'][data-narrow='true'] {
    grid-template-columns: auto 1fr;
  }
  &[data-leading-column='true'][data-narrow='true'][data-actions='menu'] {
    grid-template-columns: auto 1fr auto;
  }

  /* stripGutter={false} on a row with no strip and no mark: no first column, so the label starts
     at the row's padding. */
  &[data-gutter='none'] {
    grid-template-columns: 1fr auto;
  }
  &[data-gutter='none'][data-narrow='true'] {
    grid-template-columns: 1fr;
  }
  &[data-gutter='none'][data-narrow='true']:not([data-actions='menu']) > .reqore-severity-row-actions {
    grid-column: 1 / -1;
  }
  &[data-gutter='none'][data-narrow='true'][data-actions='menu'] {
    grid-template-columns: 1fr auto;
  }

  /* The last column, named: an item placed in a row with its column left to the grid is placed before
     the items around it, in the first column. */
  &[data-narrow='true'][data-actions='menu'] > .reqore-severity-row-actions,
  &[data-narrow='true'][data-actions='end'] > .reqore-severity-row-actions {
    grid-column: -2 / -1;
    grid-row: 1;
    align-self: start;
  }

  ${({ $clickable, theme, $intent, $transparent }) =>
    $clickable &&
    css`
      cursor: pointer;
      @media ${reqoreMedia.hover} {
        &:hover {
          background-color: ${$intent
            ? rgba(theme.intents[$intent], $transparent ? 0.04 : 0.1)
            : $transparent
            ? rgba(getPanelHairlineColor(theme), 0.08)
            : rgba(getPanelHairlineColor(theme), 1)};
        }
      }
    `}

  ${({ $raised, flat }) => $raised && flat !== false && RaisedElement}

  ${({ disabled }) => disabled && DisabledElement}
`;

const StyledStrip = styled.div<{ $intent?: TReqoreIntent; theme: IReqoreTheme }>`
  align-self: stretch;
  border-radius: 2px;
  background-color: ${({ theme, $intent }) => stripColorFor(theme, $intent)};
  // Subtle glow matching the strip colour — same pattern as FeatureCard's
  // line marker. Pulls focus to the row without using a heavier border.
  box-shadow: 0 0 22px ${({ theme, $intent }) => rgba(stripColorFor(theme, $intent), 0.3)};
`;

const StyledBody = styled.div`
  display: flex;
  flex-flow: column;
  gap: 4px;
  min-width: 0;
`;

/** The strip's column, holding the `leading` mark instead: one line tall at the label's own size,
 *  so the mark is centred on the label's first line however many lines the text runs to. */
const StyledLeadingCell = styled.span<{ theme: IReqoreTheme; $size: TSizes }>`
  align-self: start;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme, $size }) => getTextSize(theme, $size)}px;
  font-weight: 500;
  height: 1.2em;
  height: 1lh;
`;

/** A narrow row's mark (a row WITH a strip), on a line of its own above the label: a narrow row has no
 *  room to spare beside its label, and a long mark there squeezed the label into a column of short lines. */
const StyledLeadingLine = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
`;

/** A wide row's mark kept on the label's line (a row WITH a strip): the mark and the label never part.
 *  The label shrinks and wraps its own words beside the mark rather than moving below it. */
const StyledLeadingGroup = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 0 1 auto;
`;

const StyledLabelLine = styled.div<{ $wrap: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: ${({ $wrap }) => ($wrap ? 'wrap' : 'nowrap')};
  min-width: 0;
  font-weight: 500;
`;

// `text-overflow: ellipsis` only works on the actual text-bearing element,
// not its wrapper. Cascade the ellipsis CSS into the child <ReqoreP>/<ReqoreSpan>
// so the `…` glyph actually appears, while keeping the wrapper itself a flex
// item that can shrink (`min-width: 0; flex: 1 1 auto`) inside its parent.
const StyledTextSlot = styled.div<{ $wrap: boolean }>`
  min-width: 0;
  ${({ $wrap }) =>
    !$wrap &&
    css`
      flex: 1 1 auto;
      overflow: hidden;

      & > * {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
        max-width: 100%;
      }
    `}
`;

const ReqoreSeverityRow = memo(
  forwardRef<HTMLDivElement, IReqoreSeverityRowProps>(
    (
      {
        label,
        description,
        leading,
        badge,
        actions,
        narrowActions = 'stack',
        verticalAlign = 'center',
        actionsMenuLabel,
        intent,
        transparent = false,
        showStrip = true,
        stripGutter = true,
        size = 'normal',
        flat = true,
        fluid = true,
        rounded = true,
        raised,
        customTheme,
        inheritCustomTheme,
        disabled,
        tooltip,
        effect,
        labelEffect,
        descriptionEffect,
        wrap = true,
        padded = true,
        paddingSize,
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const secondarySize = useMemo(() => getOneLessSize(size), [size]);
      const descriptionTextEffect = useMemo(
        (): IReqoreEffect => ({ ...getSecondaryTextEffect(theme, 0.6), ...descriptionEffect }),
        [theme, descriptionEffect]
      );

      const interactive = !!(rest.onClick || rest.onDoubleClick);

      const hasBadge = badge !== undefined && badge !== null;

      /* Track the WRAPPER's own width (not the viewport's) so the grid responds
         to the box the row actually sits in — the drawer / sidebar / split-panel
         case, where a narrow container sits on a wide screen. The result is
         stamped on StyledRow as `data-narrow` and an attribute selector rewrites
         the grid. Shared with ReqoreEntityRow so both rows break at one width. */
      const [containerRef, isNarrow, isPhoneWidth] = useNarrowContainer<HTMLDivElement>(
        SEVERITY_ROW_NARROW_BREAKPOINT_PX
      );
      const loneAction = actions?.length === 1;
      // Narrow, two or more actions are one menu button only where the caller asks for it.
      const actionsAsMenu = isNarrow && narrowActions === 'menu' && (actions?.length ?? 0) > 1;
      const hasLeading = leading !== undefined && leading !== null && leading !== false;
      // Without a strip, the mark takes the strip's column (see StyledRow).
      const leadingColumn = hasLeading && !showStrip;
      /* Narrow, a striped row's mark (its severity tag) goes on a line of its own above the label: beside it,
         a long tag left the label a column of short lines. Wide, it stays on the label's line. */
      const leadingAbove = hasLeading && !leadingColumn && isNarrow;
      // Nothing to put in the strip's column, and the caller does not want it kept empty.
      const noGutter = !showStrip && !hasLeading && !stripGutter;
      /* Narrow, a lone action stays at the end of the label's line while the container is wider than a
         phone. Under the label, a drawer's one "Open" became a bordered bar the drawer's width on a desktop,
         because every drawer is narrower than 640px. It goes under the label, spanning the
         row, only where a full-width target is what helps: a phone-width container, or - in the default
         'stack' mode - a touch screen. A row that folds two or more into a menu
         kept its one action there already, on any pointer. */
      const coarsePointer =
        typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
      /* A lone action that says it destroys something (`destructive`) stays at the end of the label's line on
         a phone too, its icon alone where it has one, rather than a bar across the callout. Only the marker
         counts here: a severity row's action takes the severity's intent as its response to it. */
      const loneDestructive = loneAction && isDestructiveRowAction(actions?.[0], false);
      const loneActionAtLineEnd =
        isNarrow &&
        loneAction &&
        ((!isPhoneWidth &&
          (narrowActions === 'menu' || (narrowActions === 'stack' && !coarsePointer))) ||
          (isPhoneWidth && loneDestructive));
      /* Stacked (the default), one to a line, only where the container is a phone's width or narrower. Narrow
         but wider than a phone, they sit side by side under the label at their labels' widths, onto another line
         only where they do not fit, as with `'row'`: actions that answer one callout belong together (the law
         of proximity). A lone action at the end of the label's line is never stacked:
         it is there only while the container is wider than a phone. */
      const actionsStacked = isNarrow && isPhoneWidth && narrowActions !== 'row';
      /* Under the label, stacked actions and a lone action are the row's width where the row's container is a
         phone's width or narrower - on a phone, or in as narrow a container on any screen - where a full-width
         row is the easiest target there is (Fitts's law). In a container wider than a phone, each is as wide as
         its label. The container is measured, not the screen. */
      const actionsSpanRow =
        isNarrow && isPhoneWidth && (actionsStacked || loneAction) && !loneActionAtLineEnd;
      // an action on a line of its own: it is written out (an icon-only one says its tooltip), and may span it
      const actionsOnTheirOwnLine = actionsStacked || actionsSpanRow;

      return (
        <StyledContainer
          ref={containerRef}
          $fluid={fluid}
          className='reqore-severity-row-container'
        >
          <ReqoreTooltipComponent
            // A div, not the effect's span: the row holds blocks, which a span may not.
            as='div'
            data-narrow={isNarrow || undefined}
            data-actions={
              !isNarrow || !actions?.length
                ? undefined
                : actionsAsMenu
                  ? 'menu'
                  : loneActionAtLineEnd
                    ? 'end'
                    : actionsStacked
                      ? 'stack'
                      : 'row'
            }
            data-leading-column={leadingColumn || undefined}
            data-gutter={noGutter ? 'none' : undefined}
            {...rest}
            Component={StyledRow}
            tooltip={tooltip}
            ref={ref}
            theme={theme}
            $intent={intent}
            $transparent={transparent}
            size={size}
            $fluid={fluid}
            flat={flat}
            rounded={rounded}
            $raised={raised}
            $clickable={interactive}
            $padded={padded}
            $paddingSize={paddingSize ?? size}
            $verticalAlign={verticalAlign}
            disabled={disabled}
            effect={effect}
            className={`${className || ''} reqore-severity-row`}
          >
            {showStrip ? (
              <StyledStrip
                theme={theme}
                $intent={intent}
                className='reqore-severity-row-strip'
                aria-hidden
              />
            ) : leadingColumn ? (
              <StyledLeadingCell
                theme={theme}
                $size={size}
                className='reqore-severity-row-leading'
              >
                {leading}
              </StyledLeadingCell>
            ) : noGutter ? null : (
              <span aria-hidden style={{ width: STRIP_WIDTH_PX }} />
            )}
            <StyledBody className='reqore-severity-row-body'>
              {leadingAbove && (
                <StyledLeadingLine className='reqore-severity-row-leading'>{leading}</StyledLeadingLine>
              )}
              <StyledLabelLine $wrap={wrap} className='reqore-severity-row-label'>
                {hasLeading && !leadingColumn && !leadingAbove ? (
                  <StyledLeadingGroup className='reqore-severity-row-leading'>
                    {leading}
                    <StyledTextSlot $wrap={wrap}>
                      <ReqoreSpan size={size} effect={labelEffect}>
                        {label}
                      </ReqoreSpan>
                    </StyledTextSlot>
                  </StyledLeadingGroup>
                ) : (
                  <StyledTextSlot $wrap={wrap}>
                    <ReqoreSpan size={size} effect={labelEffect}>
                      {label}
                    </ReqoreSpan>
                  </StyledTextSlot>
                )}
                {hasBadge && (
                  <ButtonBadge
                    size={size}
                    content={badge}
                    margin='none'
                  />
                )}
              </StyledLabelLine>
              {description && (
                <StyledTextSlot $wrap={wrap}>
                  <ReqoreP
                    as={getReqoreTextElement(description)}
                    size={secondarySize}
                    effect={descriptionTextEffect}
                    className='reqore-severity-row-description'
                  >
                    {description}
                  </ReqoreP>
                </StyledTextSlot>
              )}
            </StyledBody>
            {actionsAsMenu && (
              <ReqoreRowActionsMenu
                className='reqore-severity-row-actions'
                actions={actions}
                size={size}
                intent={intent}
                label={actionsMenuLabel}
                rowLabel={rowLabelText(label)}
              />
            )}
            {!actionsAsMenu && actions && actions.length > 0 && (
              <ReqoreControlGroup
                gapSize='small'
                className='reqore-severity-row-actions'
                /* narrow and stacked: one to a line, each the row's width in a container a phone's width or
                   narrower and as wide as its label in a wider one; narrow in a row: as wide as they are, onto
                   another line where they do not fit - a lone one the row's width as narrow as a phone */
                vertical={actionsStacked}
                fluid={actionsSpanRow}
                wrap={isNarrow && !actionsStacked && !loneActionAtLineEnd}
              >
                {actions.map(({ shortLabel, destructive: _destructive, ...action }, idx) => {
                  /* At the end of a narrow row's label line, an action says its short label, or is its icon
                     alone where it has a tooltip (`getCompactRowAction`): a long label took the line's room.
                     On a line of its own, and wide, it says its label. */
                  const compact = loneActionAtLineEnd
                    ? getCompactRowAction({ ...action, shortLabel })
                    : undefined;

                  return (
                    <ReqoreButton
                      key={idx}
                      size={size}
                      intent={action.intent ?? intent}
                      {...action}
                      {...(actionsOnTheirOwnLine
                        ? ownLineRowActionProps(actionsSpanRow)
                        : {})}
                      {...compact}
                      // After the spread: `action` carries the consumer's raw
                      // handler and this has to be the one that wins. Applied
                      // even when the action has no handler of its own — an
                      // action button is a control, and a click that lands on
                      // one should never read as a click on the row. Without it
                      // an action and the row both fire, and a caret that
                      // toggles what the row toggles cancels itself out.
                      onClick={withStoppedPropagation<HTMLButtonElement>(action.onClick)}
                    >
                      {/* Stacked, an action with only an icon is a button of its own line: its tooltip is
                        its label, as a finger gets no tooltip to read. */}
                      {compact
                        ? compact.label
                        : hasRowActionLabel(action.label)
                          ? action.label
                          : actionsOnTheirOwnLine
                            ? getRowActionLabel({ tooltip: action.tooltip })
                            : undefined}
                    </ReqoreButton>
                  );
                })}
              </ReqoreControlGroup>
            )}
          </ReqoreTooltipComponent>
        </StyledContainer>
      );
    }
  )
);

export default ReqoreSeverityRow;
