import { rgba } from 'polished';
import { forwardRef, isValidElement, memo, useMemo, useRef } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled, { omitStyleProps, REQORE_CONTROL_GROUP_CHILD_PROPS } from '../../helpers/styled';
import {
  endOnContentEdge,
  getLineEndGlyph,
  ILineEndGlyph,
  isEdgeless,
  isIconOnly,
  lineEndGlyphFits,
} from '../../helpers/lineEndGlyph';
import { useGlyphEnd } from '../../hooks/useGlyphEnd';
import { clearCorner, PADDING_FROM_SIZE, resolvePanelRadius, TSizes } from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme } from '../../constants/theme';
import {
  changeLightness,
  getMainBackgroundColor,
  getPanelBackgroundColor,
  getPanelHairlineColor,
  getReadableColor,
  getSecondaryTextEffect,
} from '../../helpers/colors';
import {
  getOneLessSize,
  resolveAccentSize,
  TReqorePadded,
  withStoppedPropagation,
} from '../../helpers/utils';
import { useReqoreTheme } from '../../hooks/useTheme';
import { DisabledElement, RaisedElement } from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreFixed,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreSize,
  IWithReqoreTooltip,
  TReqoreTooltipProp,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import ReqoreButton, { ButtonBadge, IReqoreButtonProps, TReqoreBadge } from '../Button';
import ReqoreControlGroup, { IReqoreControlGroupProps } from '../ControlGroup';
import { IReqoreEffect, StyledEffect, StyledTextEffect, TReqoreEffectColor } from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { getReqoreTextElement, ReqoreP } from '../Paragraph';
import { ReqoreSpan } from '../Span';
import { ReqoreTooltipComponent } from '../TooltipComponent';

/** A button under a callout's words: a label and the props of a `ReqoreButton`. */
export interface IReqoreCalloutAction extends Omit<IReqoreButtonProps, 'children'> {
  /** Visible button label. */
  label?: string;
}

export interface IReqoreCalloutProps
  extends React.HTMLAttributes<HTMLDivElement>,
    IReqoreDisabled,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreEffect,
    IWithReqoreFixed,
    IWithReqoreFlat,
    IWithReqoreFluid,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /**
   * Strong primary heading rendered above the body.
   *
   * On its own — no description, no children — the icon is centred on it; with
   * a description under it the icon sits on the label line.
   */
  label?: React.ReactNode;
  /**
   * Fills its host's height, as a panel's `fill` does (`height: 100%` and `flex: 1`): two cards
   * side by side in a grid or a row end level. Its words stay at the top, and its last row (what it
   * draws under its words: its `children` or its `actions`) sits at its bottom edge, so a footer
   * row (an author, a rating, a button row) lines up across the cards. A control group given
   * `fill` hands it on, as it does to a panel. Default `false`.
   */
  fill?: boolean;
  /** Effect applied to the label. */
  labelEffect?: IReqoreEffect;
  /**
   * Body copy rendered under the label. Falls back to `children`.
   *
   * Text, inline content or blocks (a `ReqoreP`, a list, a `ReqoreControlGroup`):
   * it is drawn in a block container with the description's typography, not in
   * a paragraph, which could not hold a block. `children` render under it, in
   * the callout's body typography.
   *
   * On its own — no label, no children — the icon is centred on it; under a
   * label the icon sits on the label line. See the note on `StyledCallout`.
   */
  description?: React.ReactNode;
  /** Effect applied to the description. */
  descriptionEffect?: IReqoreEffect;
  /** Leading icon (typically an info / alert / error glyph). */
  icon?: IReqoreIconName;
  /** Color of the leading icon. Defaults to the intent color. */
  iconColor?: TReqoreEffectColor;
  /** Additional props passed to the leading ReqoreIcon. */
  iconProps?: Partial<IReqoreIconProps>;
  /** Badge(s) shown next to the label, identical to other Reqore components. */
  badge?: TReqoreBadge | TReqoreBadge[];
  /** Renders a close button on the right edge and fires when clicked. */
  onClose?: () => void;
  /** Override props for the close button. */
  closeButtonProps?: Partial<IReqoreButtonProps>;
  /**
   * Tooltip for the close button, exposed as a dedicated prop so consumers can
   * translate it without spreading `closeButtonProps`. Ignored when
   * `closeButtonProps.tooltip` is set (that keeps its precedence). Defaults to
   * `'Dismiss'`.
   */
  closeTooltip?: TReqoreTooltipProp;
  /** Where the accent strip is rendered. */
  accentPosition?: 'left' | 'top';
  /**
   * Thickness of the accent strip — a raw pixel number, or a `TSizes` name
   * resolved through `ACCENT_SIZE_TO_PX`. Defaults to `'normal'` (5px).
   */
  accentSize?: number | TSizes;
  /** Effect applied to the legacy `children` slot. */
  contentEffect?: IReqoreEffect;
  /** Round the corners. Default `true`. */
  rounded?: boolean;
  /**
   * Override the size used to derive the callout's border-radius. Defaults to `size`.
   */
  radiusSize?: TSizes;
  /** Marks the callout as clickable; auto-detected from `onClick`. */
  interactive?: boolean;
  /** Hide the tinted surface background. */
  transparent?: boolean;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow.
   * Best paired with `flat={true}` (no border); the highlight is suppressed
   * when `flat={false}` because the border already provides surface definition.
   */
  raised?: boolean;
  /**
   * Controls which axes receive the callout's outer padding.
   * - `true` (default): padding on both axes
   * - `false`: no padding (e.g. when nested inside another padded surface)
   * - `'horizontal'`: only left/right padding
   * - `'vertical'`: only top/bottom padding
   *
   * Note: when an accent strip is rendered, the side adjacent to the strip
   * still reserves room for the strip even when padding is disabled on that
   * axis — otherwise the content would collide with the strip.
   */
  padded?: TReqorePadded;
  /**
   * Size of the callout's outer padding. Defaults to `size`. Use this to
   * scale the padding independently from the callout's text scale.
   */
  paddingSize?: TSizes;
  /**
   * What to do about what the callout says: buttons on a row of their own under its words (the
   * label, the description and the children), starting on the words' edge, not under the icon,
   * and wrapping to more lines where they do not fit. Each is a label and the props of a
   * `ReqoreButton`, at the callout's size, disabled with it, and a press on one is never a press
   * on the callout. Any other node (a control of the host's own) goes on the row as it is.
   */
  actions?: IReqoreCalloutAction[] | React.ReactNode;
  /**
   * Props for the row of actions, a `ReqoreControlGroup` (wrapping, `gapSize` small):
   * `horizontalAlign='flex-end'` to right-align it, `gapSize`, `className`, `style`.
   */
  actionsProps?: Partial<IReqoreControlGroupProps>;
}

/** Whether `actions` is a list of buttons to draw, not a node of the host's own. */
const isCalloutActionList = (
  actions: IReqoreCalloutProps['actions']
): actions is IReqoreCalloutAction[] =>
  Array.isArray(actions) &&
  actions.every((action) => !!action && typeof action === 'object' && !isValidElement(action));

interface IStyledCalloutProps
  extends Omit<IReqoreCalloutProps, 'transparent' | 'raised' | 'accentSize'> {
  theme: IReqoreTheme;
  $transparent?: boolean;
  $raised?: boolean;
  $hasContent?: boolean;
  $padded: TReqorePadded;
  $paddingSize: TSizes;
  /** Always a resolved pixel number — the component maps `TSizes` names before
   *  it reaches the styles, so no css lambda ever sees a string. */
  $accentSize: number;
  /** One piece of text and nothing else beside the icon — a label alone or a
   *  description alone. See the alignment note. */
  $loneText?: boolean;
  /** The callout's inner corner radius, or 0 when it draws no corner. Its padded sides are at
   *  least this, so the icon and the label start clear of the curve (`clearCorner`). */
  $cornerInset?: number;
  /** It fills its host's height (`fill`). */
  $fillHost?: boolean;
  /** The close button is an icon with no edge: it ends where the callout's content does. */
  $lineEndGlyph?: ILineEndGlyph;
}

// Its styling flags, and the layout flags a containing `ReqoreControlGroup` hands it, are not
// its element's (nor a component it is rendered `as`). `disabled` still reaches an element that
// has it, when the component is rendered `as` one (see `omitStyleProps`).
const StyledCallout = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    'accentPosition',
    'disabled',
    'inheritCustomTheme',
    'interactive',
    'radiusSize',
    ...REQORE_CONTROL_GROUP_CHILD_PROPS
  ),
})<IStyledCalloutProps>`
  position: relative;

  > .reqore-callout-actions {
    ${({ $lineEndGlyph, $paddingSize }) =>
      $lineEndGlyph && endOnContentEdge($lineEndGlyph, PADDING_FROM_SIZE[$paddingSize] * 3)}
  }

  display: flex;
  /* Where the icon sits against the text.

     With a LABEL AND A DESCRIPTION the icon belongs on the label line, and
     top-aligning keeps it there however far the description under it wraps.
     That is the layout this component was built around.

     With ONE piece of text and nothing else — a label on its own, or a
     description on its own, the shape an inline hint nearly always takes —
     there is no second row to protect, and top-aligning only makes the text
     and the icon share a top edge. Neither is the icon's height: a label's
     line box runs 2-7px short of it (15px against 17px at small, 26px against
     33px at huge), and a description, rendered a size step down, runs shorter
     still (11px against 17px at small). So the text sat visibly above the
     icon: measured 3px between their centres in a template drawer
     with a description, 3.5px at huge with a label. The icon is centred on the
     text instead. A one-line hint lines up exactly; a wrapped one gets the
     banner convention of an icon centred on its message rather than pinned to
     a first line it does not match. Children keep the top alignment — a body
     of blocks (a list, a button row) is not a message to centre against. */
  align-items: ${({ $loneText }) => ($loneText ? 'center' : 'flex-start')};
  gap: ${({ size = 'normal' }) => PADDING_FROM_SIZE[size] * 2}px;
  width: ${({ fluid, fixed }) => (fluid && !fixed ? '100%' : undefined)};
  max-width: 100%;
  padding: ${({ $padded, $paddingSize, accentPosition = 'left', $accentSize, $cornerInset = 0 }) => {
    if ($padded === false) {
      // Even with no padding requested, the side that hosts the accent strip
      // must reserve `accentSize` so the content does not collide with it.
      return accentPosition === 'left'
        ? `0 0 0 ${$accentSize}px`
        : `${$accentSize}px 0 0 0`;
    }
    const step = PADDING_FROM_SIZE[$paddingSize];
    const v2_5 = step * 2.5;
    const v3 = step * 3;
    /* A padded side clears the corner; an unpadded one (`'vertical'`) stays flush, as asked. The
       top padding sets the content down, so a side takes only what the curve reaches at that depth
       (`clearCorner`'s `setDown`), and a callout under a big corner keeps its own width. */
    const side = (padding: number, top: number) =>
      clearCorner(padding, $cornerInset, 0, { top, gap: step });
    const horizontalOnly = $padded === 'horizontal';
    const verticalOnly = $padded === 'vertical';
    if (accentPosition === 'left') {
      // top, right, bottom, left (left side hosts the strip)
      const top = horizontalOnly ? 0 : v2_5;
      const right = verticalOnly ? 0 : side(v3, top);
      const bottom = horizontalOnly ? 0 : v2_5;
      const left = verticalOnly ? $accentSize : side(v3 + $accentSize, top);
      return `${top}px ${right}px ${bottom}px ${left}px`;
    }
    // accentPosition === 'top' — top side hosts the strip
    const top = horizontalOnly ? $accentSize : v3 + $accentSize;
    const right = verticalOnly ? 0 : side(v3, top);
    const bottom = horizontalOnly ? 0 : v3;
    const left = verticalOnly ? 0 : side(v3, top);
    return `${top}px ${right}px ${bottom}px ${left}px`;
  }};
  background-color: ${({ theme, $transparent }) =>
    $transparent ? 'transparent' : getPanelBackgroundColor(theme)};
  border: ${({ theme, flat, intent }) =>
    flat
      ? 0
      : `1px solid ${changeLightness(
          intent ? theme.intents[intent] : getMainBackgroundColor(theme),
          0.08
        )}`};
  border-radius: ${({ rounded, size = 'normal' as TSizes, radiusSize, theme }) =>
    rounded === false ? 0 : `${resolvePanelRadius(theme, radiusSize, size)}px`};
  overflow: hidden;
  /* \`fluid\` is the host's whole width, in a row and in a column alike: its width is 100% and it may shrink to share
     a row, but it never grows along the host's main axis. Growing (\`flex: 1\`) filled a row's width, and in a column
     host it filled the column's whole height instead, so a fluid callout in a dialog body stood a screen tall. */
  flex: ${({ fluid }) => (fluid ? '0 1 auto' : '0 0 auto')};
  ${({ $fillHost }) =>
    $fillHost
      ? css`
          /* \`fill\` asks for the growing \`fluid\` never does: a panel's fill, the host's height and
             the rest of a column it shares. Its padding is inside that height. */
          box-sizing: border-box;
          height: 100%;
          flex: 1;
        `
      : undefined}
  transition:
    background-color 0.16s ease,
    transform 0.16s ease;

  &::before {
    content: '';
    position: absolute;
    ${({ accentPosition = 'left', $accentSize }) =>
      accentPosition === 'left'
        ? css`
            top: 0;
            bottom: 0;
            left: 0;
            width: ${$accentSize}px;
          `
        : css`
            top: 0;
            right: 0;
            left: 0;
            height: ${$accentSize}px;
          `}
    background-color: ${({ theme, intent }) =>
      intent ? theme.intents[intent] : changeLightness(getMainBackgroundColor(theme), 0.22)};
  }

  ${({ $raised, flat }) => $raised && flat !== false && RaisedElement}

  ${({ disabled }) => disabled && DisabledElement}

  ${({ interactive, theme, intent, $transparent }) =>
    interactive
      ? css`
          cursor: pointer;

          @media ${reqoreMedia.hover} {
            &:hover {
              transform: translateY(-1px);
              background-color: ${intent
                ? rgba(theme.intents[intent], $transparent ? 0.04 : 0.1)
                : $transparent
                ? rgba(getPanelHairlineColor(theme), 0.08)
                : changeLightness(getMainBackgroundColor(theme), -0.32)};
            }
          }
        `
      : undefined}
`;

const StyledCalloutBody = styled.div<{ $fillHost?: boolean }>`
  display: flex;
  flex-flow: column;
  gap: 6px;
  flex: 1 1 auto;
  min-width: 0;

  ${({ $fillHost }) =>
    $fillHost &&
    css`
      /* The callout's height, whatever its icon is aligned to. Its words stay at the top and its
         last row, what is drawn under them, goes to the bottom edge. */
      align-self: stretch;

      > .reqore-callout-action-row:last-child,
      > .reqore-callout-content:last-child:not(:first-child) {
        margin-top: auto;
      }
    `}
`;

/** The row of actions under a callout's words: a little more room above it than between them. */
const StyledCalloutActionRow = styled.div<{ $size: TSizes; $fillHost?: boolean }>`
  margin-top: ${({ $size }) => PADDING_FROM_SIZE[$size] / 2}px;
  min-width: 0;

  ${({ $fillHost, $size }) =>
    $fillHost &&
    css`
      /* At the bottom edge (an auto margin), with the room above it it always has. */
      padding-top: ${PADDING_FROM_SIZE[$size] / 2}px;
    `}
`;

const StyledCalloutLabelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
`;

/**
 * The body of a callout given plain children (rather than a label/description
 * pair).
 *
 * Deliberately NO font-weight. This used to force 800 on everything inside it,
 * which is heavier than the callout's own label — a `ReqoreSpan` at `bold`
 * (700) sitting above a paragraph at 800 reads as though the paragraph were the
 * heading. More to the point, bold is how a writer marks the few words that
 * matter, and a component that sets an entire block to extra-bold takes that
 * away from every consumer at once: emphasis inside the block becomes
 * invisible, because there is nothing left to be heavier than.
 *
 * Callers who do want a heavy body still have `contentEffect={{ weight }}`.
 */
const StyledCalloutContent = styled(StyledTextEffect)<{
  size: IReqoreCalloutProps['size'];
  theme: IReqoreTheme;
  /* Set when the body sits under a label. Without a type scale, a callout with no
     label has nothing for its body to be smaller than, so the body is the callout's
     voice and runs 1.2 times the base size; under a label it is body copy, and body
     copy larger than the heading above it reads as the heading being the
     afterthought. Under a type scale it is body copy either way. */
  $underLabel?: boolean;
  /* Set when the body is the callout's only content, a direct child of its row: it fills the
     row, as the labelled body does. Without it the body shrank to its widest line, so anything
     meant to span the callout (a full-width box, a table, a revealed panel) stopped at the width
     of the sentence above it. */
  $fill?: boolean;
}>`
  ${({ $fill }) => ($fill ? 'flex: 1 1 auto; min-width: 0;' : '')}
  color: ${({ theme }) => rgba(getReadableColor(theme, undefined, undefined, true), 0.84)};
  /* Under a theme's own type scale a callout's words are body text at its own size, never louder
     than the body: 1.2 times the step drew 15.6px on a 13px body, a size no other
     text has. A theme without a scale renders as before, as \`typeScale\` promises. */
  font-size: ${({ size = 'normal', $underLabel, theme }) =>
    getTextSize(theme, size as TSizes) * ($underLabel || theme.typeScale?.text ? 1 : 1.2)}px;
  line-height: 1.25;
`;

export const ReqoreCallout = memo(
  forwardRef<HTMLDivElement, IReqoreCalloutProps>(
    (
      {
        children,
        label,
        labelEffect,
        description,
        descriptionEffect,
        icon,
        iconColor,
        iconProps,
        badge,
        onClose,
        closeButtonProps,
        closeTooltip = 'Dismiss',
        size = 'normal',
        customTheme,
        inheritCustomTheme,
        intent,
        className,
        flat,
        fluid,
        fixed,
        disabled,
        tooltip,
        rounded = true,
        transparent = false,
        raised,
        effect,
        contentEffect,
        interactive,
        onClick,
        accentPosition = 'left',
        accentSize,
        padded = true,
        paddingSize,
        actions,
        actionsProps,
        fill = false,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const isInteractive = interactive || !!onClick;
      const descriptionSize = useMemo(() => getOneLessSize(size), [size]);
      const descriptionTextEffect = useMemo(
        (): IReqoreEffect => ({ ...getSecondaryTextEffect(theme, 0.78), ...descriptionEffect }),
        [theme, descriptionEffect]
      );
      // Resolved ONCE, here — the styles do arithmetic with the value (padding
      // reservation), so they must only ever see a number. Shared with ReqorePanel.
      const accentSizePx = useMemo(() => resolveAccentSize(accentSize), [accentSize]);
      const hasBadge = badge !== undefined && badge !== null;
      const hasIcon = !!icon || !!iconProps?.image;
      const hasStructuredContent = !!label || !!description;
      const hasActions = isCalloutActionList(actions)
        ? actions.length > 0
        : actions !== undefined && actions !== null && actions !== false;
      // Exactly one piece of text beside the icon — see `StyledCallout`. A row of actions under
      // it is more than one, and the icon stays on the first line.
      const loneText = !children && !hasActions && !!label !== !!description;
      // The corner the padded sides clear: the radius less the border. A flat, transparent
      // callout has neither a surface nor an edge, so it draws no corner to clear.
      const cornerInset =
        rounded && (!flat || !transparent)
          ? Math.max(0, resolvePanelRadius(theme, rest.radiusSize, size) - (flat ? 0 : 1))
          : 0;

      /* The close button as it is drawn. An icon with no edge ends as far in from the callout's edge as the icon or
         the words start on the other side: the sides are wide enough for its box to reach into them. */
      const closeButton: IReqoreButtonProps = {
        ...closeButtonProps,
        icon: closeButtonProps?.icon ?? 'CloseLine',
        minimal: closeButtonProps?.minimal ?? true,
        flat: closeButtonProps?.flat ?? true,
        size: closeButtonProps?.size ?? size,
      };
      const closeRef = useRef<HTMLButtonElement>(null);
      const closeEndsTheLine =
        !!onClose &&
        (padded === true || padded === 'horizontal') &&
        isIconOnly(closeButton) &&
        isEdgeless(closeButton, theme);
      const glyphEnd = useGlyphEnd(closeEndsTheLine ? closeButton.icon : undefined, () =>
        // a loading button draws another icon meanwhile
        closeButton.loading ? undefined : closeRef.current?.querySelector('svg')
      );
      const closeGlyph = closeEndsTheLine
        ? getLineEndGlyph(closeButton, size, theme, glyphEnd)
        : undefined;
      // in padding too tight for that the button's box stays the line, its icon in the middle of it
      const lineEndGlyph =
        closeGlyph && lineEndGlyphFits(closeGlyph, PADDING_FROM_SIZE[paddingSize ?? size] * 3)
          ? closeGlyph
          : undefined;

      const actionRow = useMemo(
        () =>
          hasActions ? (
            <StyledCalloutActionRow
              $size={size}
              $fillHost={fill}
              className='reqore-callout-action-row'
            >
              <ReqoreControlGroup wrap gapSize='small' size={size} {...actionsProps}>
                {isCalloutActionList(actions)
                  ? actions.map(({ label: actionLabel, ...action }, index) => (
                      <ReqoreButton
                        key={index}
                        size={size}
                        customTheme={customTheme}
                        // A disabled callout's actions are disabled, out of the tab order too.
                        disabled={disabled}
                        {...action}
                        className={`${action.className || ''} reqore-callout-action`.trim()}
                        // An action is a control: a press on it is never a press on the callout.
                        onClick={withStoppedPropagation<HTMLButtonElement>(action.onClick)}
                      >
                        {actionLabel}
                      </ReqoreButton>
                    ))
                  : actions}
              </ReqoreControlGroup>
            </StyledCalloutActionRow>
          ) : null,
        [hasActions, actions, actionsProps, size, customTheme, disabled, fill]
      );

      const resolvedIconColor: TReqoreEffectColor = useMemo(() => {
        if (iconColor) return iconColor;
        if (intent) return theme.intents[intent] as TReqoreEffectColor;
        return getReadableColor(theme, undefined, undefined, true) as TReqoreEffectColor;
      }, [iconColor, intent, theme]);

      return (
        <ReqoreTooltipComponent
          // A div, not the effect's span: the callout holds blocks, which a span may not.
          as='div'
          {...rest}
          ref={ref}
          Component={StyledCallout}
          theme={theme}
          customTheme={customTheme}
          inheritCustomTheme={inheritCustomTheme}
          intent={intent}
          flat={flat}
          fluid={fluid}
          fixed={fixed}
          disabled={disabled}
          tooltip={tooltip}
          rounded={rounded}
          $transparent={transparent}
          $raised={raised}
          effect={{ interactive: isInteractive, ...effect }}
          interactive={isInteractive}
          onClick={onClick}
          size={size}
          accentPosition={accentPosition}
          $accentSize={accentSizePx}
          $padded={padded}
          $paddingSize={paddingSize ?? size}
          $loneText={loneText}
          $cornerInset={cornerInset}
          $fillHost={fill}
          $lineEndGlyph={lineEndGlyph}
          className={`${className || ''} reqore-callout`}
        >
          {hasIcon && (
            <ReqoreIcon
              {...iconProps}
              icon={icon}
              size={size}
              color={resolvedIconColor}
              className='reqore-callout-icon'
            />
          )}
          {hasStructuredContent ? (
            <StyledCalloutBody className='reqore-callout-body' $fillHost={fill}>
              {label && (
                <StyledCalloutLabelRow className='reqore-callout-label-row'>
                  <ReqoreSpan
                    size={size}
                    effect={{ weight: 'bold', ...labelEffect }}
                    className='reqore-callout-label'
                  >
                    {label}
                  </ReqoreSpan>
                  {hasBadge && <ButtonBadge size={size} content={badge} margin='none' />}
                </StyledCalloutLabelRow>
              )}
              {description && (
                <ReqoreP
                  as={getReqoreTextElement(description)}
                  size={descriptionSize}
                  effect={descriptionTextEffect}
                  className='reqore-callout-description'
                >
                  {description}
                </ReqoreP>
              )}
              {/* A label with children used to render the label alone and DROP
                  the body — silently, which is the worst way for a component to
                  disagree with its caller. The body goes under the label, in
                  the same block the unstructured branch uses, in the callout's
                  body typography rather than the description's.

                  Both render when both are given: prose in the description and
                  an affordance under it is a real shape, and picking a winner
                  would be the same silent drop in a smaller box. */}
              {children && (
                <StyledCalloutContent
                  // A div: children may be blocks (a button row, a list), which a span may not hold.
                  as='div'
                  theme={theme}
                  size={label ? descriptionSize : size}
                  $underLabel={!!label}
                  effect={contentEffect || {}}
                  className='reqore-callout-content'
                >
                  {children}
                </StyledCalloutContent>
              )}
              {!label && hasBadge && <ButtonBadge size={size} content={badge} margin='none' />}
              {actionRow}
            </StyledCalloutBody>
          ) : hasActions ? (
            // Words and their actions in one column: the actions start where the words do
            <StyledCalloutBody className='reqore-callout-body' $fillHost={fill}>
              <StyledCalloutContent
                as='div'
                theme={theme}
                size={size}
                effect={contentEffect || {}}
                className='reqore-callout-content'
              >
                {children}
                {hasBadge && <ButtonBadge size={size} content={badge} margin='left' />}
              </StyledCalloutContent>
              {actionRow}
            </StyledCalloutBody>
          ) : (
            <StyledCalloutContent
              // A div: children may be blocks (a button row, a list), which a span may not hold.
              as='div'
              theme={theme}
              size={size}
              $fill
              effect={contentEffect || {}}
              className='reqore-callout-content'
            >
              {children}
              {hasBadge && (
                <ButtonBadge
                  size={size}
                  content={badge}
                  margin='left'
                />
              )}
            </StyledCalloutContent>
          )}
          {onClose && (
            <ReqoreControlGroup className='reqore-callout-actions' gapSize='small'>
              <ReqoreButton
                {...closeButton}
                ref={closeRef}
                tooltip={closeButtonProps?.tooltip ?? closeTooltip}
                onClick={(event) => {
                  event.stopPropagation();
                  closeButtonProps?.onClick?.(event);
                  onClose();
                }}
                className={`reqore-callout-close ${closeButtonProps?.className ?? ''}`.trim()}
              />
            </ReqoreControlGroup>
          )}
        </ReqoreTooltipComponent>
      );
    }
  )
);

export default ReqoreCallout;
