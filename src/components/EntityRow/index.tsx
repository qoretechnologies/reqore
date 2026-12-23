import { rgba } from 'polished';
import { forwardRef, memo, useCallback, useMemo } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled, { omitStyleProps, REQORE_CONTROL_GROUP_CHILD_PROPS } from '../../helpers/styled';
import {
  CONTROL_HORIZONTAL_PADDING_FROM_SIZE,
  CONTROL_VERTICAL_PADDING_FROM_SIZE,
  ICON_FROM_SIZE,
  PADDING_FROM_SIZE,
  RADIUS_FROM_SIZE,
  SIZE_TO_PX,
  TOUCH_TARGET_PX,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getMainBackgroundColor,
  getPanelHairlineColor,
  getReadableColorOnFill,
  getSecondaryTextEffect,
} from '../../helpers/colors';
import { getTextSize } from '../../helpers/typeScale';
import {
  getOneLessSize,
  isStringSize,
  resolvePadding,
  TReqorePadded,
  withStoppedPropagation,
} from '../../helpers/utils';
import { useGlyphEnd } from '../../hooks/useGlyphEnd';
import { useNarrowContainer } from '../../hooks/useNarrowContainer';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  DisabledElement,
  getTapAreaSize,
  INACTIVE_ICON_SCALE,
  RaisedElement,
  TAP_AREA_ATTRIBUTE,
} from '../../styles';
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
import { IReqoreIconName } from '../../types/icons';
import ReqoreButton, { ButtonBadge, IReqoreButtonProps, TReqoreBadge } from '../Button';
import ReqoreControlGroup from '../ControlGroup';
import ReqoreDropdown, { IReqoreDropdownProps } from '../Dropdown';
import { IReqoreEffect, StyledEffect, TReqoreEffectColor } from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { IReqorePanelSubAction } from '../Panel';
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
import { AVATAR_SIZE_FROM_SIZE, IReqoreAvatarProps, ReqoreAvatar } from '../Avatar';
import { ReqoreRowText } from '../RowText';

export interface IReqoreEntityRowAction
  extends Omit<IReqoreButtonProps, 'children'>,
    IReqoreRowActionShortLabel,
    IReqoreRowActionDestructive {
  /** Visible button label. */
  label?: string;
  /**
   * Turns this action into an overflow menu instead of a plain button — the row
   * equivalent of `IReqorePanelAction.actions`, and named to match it.
   *
   * Typical use is a "three dots" menu: `{ icon: 'More2Line', actions: [...] }`.
   * Entries with `show: false` are dropped.
   */
  actions?: IReqorePanelSubAction[];
  /** Extra props for the dropdown rendered when `actions` is set. */
  actionsProps?: IReqoreDropdownProps;
  /**
   * Turns this action into a group of actions drawn joined - one outline, the buttons touching (a stacked
   * `ReqoreControlGroup`) - as `IReqorePanelAction.group` does, and named to match it. The group takes this
   * action's `intent`, `size`, `customTheme`, `fixed`, `fluid` and `className`. Actions of the same look that
   * belong together (Edit, Test) read as one set when they share a region (the law of common region), and an
   * action drawn apart before them (a primary one) stands out from them. Narrow, where the actions are one to a
   * line (`narrowActions='stack'`) or folded into a menu, a group's actions are listed one by one.
   */
  group?: IReqoreEntityRowAction[];
}

/** Every action a row draws, a group's one by one: what is counted, folded into a menu, or put one to a line. */
const flattenRowActions = (actions: IReqoreEntityRowAction[]): IReqoreEntityRowAction[] =>
  actions.flatMap((action) => (action.group?.length ? flattenRowActions(action.group) : [action]));

/**
 * Opening a row's overflow menu must not also fire the row underneath it.
 *
 * Defined at module scope rather than inline: `ReqoreDropdown` is memoised, and a
 * fresh arrow on every render is a new prop identity that defeats the memo. This
 * handler closes over nothing, so one shared instance is all that is ever needed —
 * `useCallback` would still allocate one per row.
 */
const stopRowClick = withStoppedPropagation<HTMLElement>();

/** Same reasoning: a stable predicate instead of a new closure per render. */
const isSubActionShown = ({ show }: IReqorePanelSubAction) => show !== false;

/**
 * A menu with no words of its own, its icon alone (a "⋯"): stacked, it stays at the end of the label's line
 * (`narrowActions='stack'`).
 */
const isIconOnlyMenu = (action: IReqoreEntityRowAction): boolean =>
  !!action.actions?.length && !hasRowActionLabel(action.label);

/**
 * Whether an action is drawn with no edge and no fill at rest: `flat`, and `minimal` or `transparent`. A minimal
 * one is washed in its intent or its own colour, and that is a fill - except where the theme draws the intent as
 * words or as an outline, which an icon alone gets no box from (`theme.buttons.intentLook`). A group has the one
 * outline of its buttons.
 */
const isEdgeless = (
  action: IReqoreEntityRowAction,
  theme: IReqoreTheme,
  rowIntent?: TReqoreIntent
): boolean => {
  if (action.group?.length) {
    return action.group.every((child) => isEdgeless(child, theme, rowIntent));
  }
  if (!action.flat || action.active || !(action.minimal || action.transparent)) {
    return false;
  }

  const intent = action.intent ?? rowIntent;
  const intentLook = intent ? theme.buttons?.intentLook?.[intent] : undefined;
  if (intentLook === 'outline' && hasRowActionLabel(action.label) && !action.transparent) {
    return false;
  }

  return (
    !!action.transparent ||
    ((!intent || !!intentLook) && !action.effect?.gradient && !action.customTheme?.main)
  );
};

/** Whether all an action draws is its icon. */
const isIconOnly = (action: IReqoreEntityRowAction): boolean =>
  !!action.icon &&
  !hasRowActionLabel(action.label) &&
  !action.group?.length &&
  !action.rightIcon &&
  !action.description &&
  !action.leading &&
  !(action.shortcut && action.shortcutHint !== false) &&
  !action.leftIconProps &&
  !(action.badge || action.badge === 0);

/** The last action of a row, drawn with no edge: how its icon alone ends on the edge of the row's content. */
interface ILineEndGlyph {
  /** The width of the button, px. */
  width: number;
  /** From the button's middle to the end of what its icon draws, px. */
  reach: number;
  /** The button's own padding at its sides, px. */
  padding: number;
  /** The px a finger's area is asked to be, where the button has one. */
  tapArea?: number;
}

export interface IReqoreEntityRowProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    IReqoreDisabled,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreEffect,
    IWithReqoreFlat,
    IWithReqoreFluid,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /** Primary text — e.g. the entity's name. */
  label: React.ReactNode;
  /**
   * Secondary text — typically a one-line description.
   *
   * Text, inline content or blocks (a `ReqoreP`, a list, a `ReqoreControlGroup`): it is drawn in
   * a block container with the description's typography, not in a paragraph, which could not
   * hold a block.
   */
  description?: React.ReactNode;
  /** Tertiary text — e.g. "Last run: success · 3 hours ago · 384ms". */
  metadata?: React.ReactNode;
  /** Badge(s) shown next to the label, identical to other Reqore components. */
  badge?: TReqoreBadge | TReqoreBadge[];
  /** Icon shown in the leading icon tile. */
  icon?: IReqoreIconName;
  /** Image rendered inside the leading icon tile (overrides `icon` if both set). */
  iconImage?: string;
  /**
   * A person (or a team) in the leading slot, drawn as a `ReqoreAvatar` in place of the icon tile: their picture,
   * or the person icon in a filled circle, or their initials. At the row's size unless it names one; named by the
   * row's label unless it names itself. A row of members is a row of avatars, not of icon tiles.
   */
  avatar?: IReqoreAvatarProps;
  /** Custom color for the leading icon (defaults to intent or readable color). */
  iconColor?: TReqoreEffectColor;
  /** Additional props passed to the leading ReqoreIcon. */
  iconProps?: Partial<IReqoreIconProps>;
  /** Right-side action button(s). */
  actions?: IReqoreEntityRowAction[];
  /**
   * How two or more actions are shown when the row is narrow (below 480px of its container):
   * `'row'` (default) keeps them under the label as a row of buttons, onto another line where they do not
   * fit; `'stack'` puts them under the label one to a line, each the row's width (a narrow entity row's
   * container is a phone's width or narrower, where a control spans its row); `'menu'`, opted into, folds
   * them into one menu button at the end of the label's line - an action that is itself a menu becomes a
   * submenu there. See `TReqoreNarrowRowActions`. A single action is a button under the label, the row's
   * width, in every mode. Stacked, a menu with no words of its own (a "⋯", its icon alone) stays at the end
   * of the label's line: written out on a line of its own it was a bar the row's width that named a menu,
   * and the row a line taller.
   */
  narrowActions?: TReqoreNarrowRowActions;
  /**
   * Where the actions sit while the row is wide: `'end'` (default) at the end of the row, beside the label and
   * the description, or `'below'` under them, as a row of buttons each as wide as what it says, onto another
   * line where they do not fit. For a row whose words need its width - a description of a few lines in a
   * drawer or a card - where actions beside them leave the words a column a few words wide. Narrow (below
   * 480px of its container) the actions are under the label in either case, and `narrowActions` says how.
   */
  actionsPosition?: 'end' | 'below';
  /**
   * Where the leading mark (icon, tile or avatar) and the trailing actions sit against the label and the
   * description: `'center'` (default) on the row's middle, or `'start'` on the label's line. A row whose
   * description runs to several lines takes `'start'`: centred, the mark and the actions drift to the
   * middle of the text, and the eye has to hunt for them beside the line they belong to.
   *
   * With `'start'`, an action beside the label that has an edge or a fill has its top edge on the top of the
   * label's line, where the icon tile starts too: the space above the button is the space above the words. An
   * action with neither (`flat` and `minimal`) is centred on that button. Words lower than the button (a label
   * alone) are centred on it, and it on them.
   *
   * Where no action beside the label has an edge, there is none to line up: their middle is on the middle of the
   * label's first line, whatever their size. One taller than the line reaches over the row's top padding, never
   * past the row's edge: a row with less padding than that (`padded={false}`) gives its words the room that is
   * missing, which makes one with a description about 7px taller at `small` and 10px at `normal`. A `label` that
   * is a node of its own is met at its first line of text, and one with no text in it (a picture alone) at its
   * bottom edge: give such a row `'center'`. A label that is a flex row is met at its first item, so centre its
   * items on each other; a dot beside words leaves the actions about 1.5px off.
   */
  verticalAlign?: 'center' | 'start';
  /** What the menu button of `narrowActions='menu'` is called (its accessible name and tooltip). */
  actionsMenuLabel?: string;
  /** Hide the intent-tinted background. Mirrors `transparent` on other components. */
  transparent?: boolean;
  /** Round the row corners. Default `true`. */
  rounded?: boolean;
  /** Show the leading icon tile. Default `true` when icon/iconImage is provided. */
  showIcon?: boolean;
  /**
   * Show the tinted/rounded background tile around the leading icon.
   * - When the row is opaque (`transparent={false}`, the default), defaults
   *   to `true`.
   * - When the row is `transparent={true}`, defaults to `false` so the bare
   *   icon does not sit on a tile that fights the transparent surface.
   * - Pass an explicit boolean to override the default in either direction.
   */
  iconHasBackground?: boolean;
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
   * the padding independently from the row's text/icon scale (e.g. a `big`
   * row with `paddingSize='small'` for a denser layout).
   */
  paddingSize?: TSizes;
  /**
   * Subtle 3D "raised" effect — inset top highlight + inset bottom shadow.
   * Best paired with `flat={true}` (no border); the highlight is suppressed
   * when `flat={false}` because the border already provides surface definition.
   */
  raised?: boolean;
  /** Effect applied to the label text. */
  labelEffect?: IReqoreEffect;
  /** Effect applied to the description text. */
  descriptionEffect?: IReqoreEffect;
  /** Effect applied to the metadata text. */
  metadataEffect?: IReqoreEffect;
  /**
   * Whether description and metadata wrap when they overflow.
   * - `true` (default): wrap to multiple lines
   * - `false`: single line with ellipsis
   */
  wrap?: boolean;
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
  $hasIcon?: boolean;
  $iconHasBackground?: boolean;
  $raised?: boolean;
  $padded: TReqorePadded;
  $paddingSize: TSizes;
  $verticalAlign: 'center' | 'start';
  /** `verticalAlign='start'` with actions of no edge beside the label: the px of the tallest, which the row has room for. */
  $lineActionsPx?: number;
  /** `verticalAlign='start'` with an action one can see the edge of beside the label: what shares its top edge. */
  $topEdge?: ITopEdge;
  /** The last action is an icon with no edge: it ends where the row's content does. */
  $lineEndGlyph?: ILineEndGlyph;
  /** An icon with no tile, centred on the label's first line. */
  $iconOnLine?: boolean;
}

export const ICON_TILE_SIZE_FROM_SIZE: Record<TSizes, number> = {
  micro: 18,
  tiny: 22,
  small: 26,
  normal: 32,
  big: 40,
  huge: 48,
  massive: 56,
};

/**
 * The room a row keeps for a button `px` tall on its label's first line. The row's least height has the button
 * between its paddings and borders. The actions' box is as tall as the button less what of it fits in the
 * padding above and below, with the label's line in its middle: where the padding is enough it is that line
 * alone, and where it is not, the words start that much lower and the button stays in the row. The leading
 * mark goes down with them; a tile, taller than the line, only as far as it still ends where the button does.
 */
const roomForLineActions = (
  px: number,
  {
    $padded,
    $paddingSize,
    $hasIcon,
    $iconOnLine,
    size,
    flat,
  }: Pick<
    IStyledRowProps,
    '$padded' | '$paddingSize' | '$hasIcon' | '$iconOnLine' | 'size' | 'flat'
  >
) => {
  const padding =
    $padded === true || $padded === 'vertical' ? PADDING_FROM_SIZE[$paddingSize] * 2 : 0;
  const box = Math.max(0, px - padding * 2);
  const markRoom = $iconOnLine ? box : Math.max(0, box - ICON_TILE_SIZE_FROM_SIZE[size]);

  return css`
    min-height: ${px + padding * 2 + (flat ? 0 : 2)}px;

    > .reqore-entity-row-line-actions {
      min-height: ${box}px;
    }

    ${$hasIcon &&
    css`
      > .reqore-entity-row-mark {
        margin-top: clamp(0px, calc((${box}px - 1lh) / 2), ${markRoom}px);
      }
    `}
  `;
};

/** What stands beside the words of a row aligned to its label's line, where an action has an edge. */
interface ITopEdge {
  /** Each action as it is drawn, in order: its height, and whether it has an edge or a fill. */
  actions: { px: number; edgeless: boolean }[];
  /** The height of the leading mark: a tile's, an avatar's, or one line for an icon with no tile. */
  mark?: string;
  /** The same in px, for a mark that has a size of its own. */
  markPx: number;
}

/**
 * The label's line, the leading mark and every action with an edge start on one line, and an action with none is
 * centred on the tallest button. Where the words are lower than the tallest of them, all are centred on each other
 * instead. No size is measured: the words are at least as tall as the tallest, in the middle of that room, and the
 * others read the row's own height (`100%`): as tall as the tallest, the words fit beside it, and they move down
 * to its middle; any taller, and they stay at the top.
 */
const alignTopEdges = ({ actions, mark, markPx }: ITopEdge, leastPx = 0) => {
  const drawn = actions.map(({ px, edgeless }) => ({ px: Math.max(px, leastPx), edgeless }));
  const button = Math.max(...drawn.filter(({ edgeless }) => !edgeless).map(({ px }) => px));
  const tallest = Math.max(markPx, ...drawn.map(({ px }) => px));
  /* 0 under words taller than the tallest, `down` beside lower ones */
  const besideLowWords = (down: string) =>
    `clamp(0px, calc((${tallest + 0.5}px - 100%) * 999), ${down})`;

  return css`
    > .reqore-entity-row-body {
      min-height: ${tallest}px;
      justify-content: center;
      align-content: center;
    }

    > .reqore-entity-row-mark {
      position: relative;
      top: ${besideLowWords(`calc((${tallest}px - ${mark ?? '0px'}) / 2)`)};
    }

    > .reqore-entity-row-actions {
      align-self: stretch;
      align-items: flex-start;

      > * {
        align-self: flex-start;
      }

      ${drawn.map(({ px, edgeless }, index) => {
        const rest = edgeless ? (button - px) / 2 : 0;

        return css`
          > *:nth-child(${index + 1}) {
            top: calc(${rest}px + ${besideLowWords(`${(tallest - px) / 2 - rest}px`)});
          }
        `;
      })}
    }
  `;
};

/**
 * A last action drawn as its icon alone, with no edge: what one sees of it, the icon, ends on the edge of the
 * row's content, as the words start on the other. Its unseen box, and a finger's area around it, reach into the
 * row's padding and never past the row's edge: where the padding is less than the box needs, the icon goes the
 * rest of the way inside its box. A row with no padding at its side has nowhere to reach, and is left as it is.
 */
const endOnContentEdge = ({ width, reach, padding, tapArea }: ILineEndGlyph, room: number) => {
  if (!room) {
    return undefined;
  }

  const past = Math.max(0, width / 2 - reach);
  const over = Math.min(past, room);
  const inside = past - over;
  const areaPast = tapArea ? Math.max(0, (tapArea - width) / 2) : 0;
  const areaEnd = Math.min(areaPast, room - over);

  return css`
    margin-right: -${over}px;

    ${inside > 0 &&
    css`
      > .reqore-button:last-child {
        padding-left: ${padding + inside * 2}px;
      }
    `}

    /* a finger's area as wide as asked, moved back into the row */
    ${areaEnd < areaPast &&
    css`
      @media ${reqoreMedia.coarsePointer} {
        > .reqore-button[${TAP_AREA_ATTRIBUTE}]:last-child::after {
          left: -${areaPast * 2 - areaEnd}px;
          right: -${areaEnd}px;
        }
      }
    `}
  `;
};

const tintedBgFor = (theme: IReqoreTheme, intent?: TReqoreIntent) =>
  intent
    ? rgba(theme.intents[intent], 0.06)
    : rgba(changeLightness(getMainBackgroundColor(theme), 0.04), 1);

/* Wrapper the ResizeObserver measures. Width follows the row's `fluid` prop so a
   `fluid={false}` row nested in a flex parent still shrinks to content and the
   observer sees the shrunk width. Mirrors ReqoreSeverityRow. */
const StyledContainer = styled.div<{ $fluid: boolean }>`
  width: ${({ $fluid }) => ($fluid ? '100%' : 'auto')};
`;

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
  grid-template-columns: ${({ $hasIcon, $iconHasBackground, size }) =>
    $hasIcon
      ? `${$iconHasBackground ? `${ICON_TILE_SIZE_FROM_SIZE[size]}px` : 'auto'} 1fr auto`
      : '1fr auto'};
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

  /* Narrow-container layout, driven by the data-narrow attribute the row's
     ResizeObserver stamps on it. See useNarrowContainer for why this is an
     attribute selector rather than a CSS container query.

     row-gap is deliberately tighter than the (horizontal) column gap: once the
     actions sit under the label the row already has breathing room from the
     description above them, so a full column-gap reads as a dead band. */
  &[data-narrow='true'],
  &[data-actions-position='below'] {
    grid-template-columns: ${({ $hasIcon, $iconHasBackground, size }) =>
      $hasIcon
        ? `${$iconHasBackground ? `${ICON_TILE_SIZE_FROM_SIZE[size]}px` : 'auto'} 1fr`
        : '1fr'};
    grid-auto-rows: max-content;
    row-gap: ${({ size }) => PADDING_FROM_SIZE[size]}px;
  }
  &[data-narrow='true'] > .reqore-entity-row-actions,
  &[data-actions-position='below'] > .reqore-entity-row-actions {
    grid-column: ${({ $hasIcon }) => ($hasIcon ? '2 / -1' : '1 / -1')};
    grid-row: 2;
    max-width: 100%;
    justify-content: flex-start;
  }

  /* Narrow, the actions are under the label: a row of buttons that goes onto another line where it does not
     fit, or with narrowActions='stack' one to a line (each the row's width in a phone-width container), as
     ReqoreSeverityRow's: on one line that does not wrap, labelled actions reached past the row on
     a phone. A finger gets a target it can hit. A menu at the end of the label's line keeps its drawn
     size, and takes a finger's area around it instead (\`tapArea\`): a 44px button made the label's line
     44px tall. */
  @media (pointer: coarse) {
    &[data-narrow='true'] > .reqore-entity-row-actions > .reqore-button {
      min-height: ${TOUCH_TARGET_PX}px;
    }
  }

  /* Narrow, two or more actions are one menu button at the end of the label's line, not
     a line each under it: the label keeps its width, and a list of rows does not grow by a line per
     action. A row of that mode with one action keeps it there too, as a button of its own ('end'): under the
     label it was a line of its own for one button, where a row with more had none. The
     columns are the wide row's. */
  &[data-narrow='true'][data-actions='menu'],
  &[data-narrow='true'][data-actions='end'] {
    grid-template-columns: ${({ $hasIcon, $iconHasBackground, size }) =>
      $hasIcon
        ? `${$iconHasBackground ? `${ICON_TILE_SIZE_FROM_SIZE[size]}px` : 'auto'} 1fr auto`
        : '1fr auto'};
  }
  /* The last column, named: an item placed in a row with its column left to the grid is placed before
     the items around it, in the first column. */
  &[data-narrow='true'][data-actions='menu'] > .reqore-entity-row-actions,
  &[data-narrow='true'][data-actions='end'] > .reqore-entity-row-actions {
    grid-column: -2 / -1;
    grid-row: 1;
    align-self: start;
  }

  /* verticalAlign='start', the actions beside the label: they are in a box of their own (StyledLineActions)
     that is one line of the label's text and shares its baseline, so it is on that line whatever else the
     line holds (a taller badge, a node of the caller's). The row keeps room for the tallest button, its
     content in the middle of it (\`roomForLineActions\`), so a row of one line is as tall as its button. */
  ${(props) =>
    props.$lineActionsPx !== undefined &&
    css`
      ${roomForLineActions(props.$lineActionsPx, props)}
      align-content: center;

      > .reqore-entity-row-body,
      > .reqore-entity-row-line-actions {
        align-self: first baseline;
      }

      &[data-narrow='true'] > .reqore-entity-row-line-actions {
        grid-column: -2 / -1;
        grid-row: 1;
      }

      @media (pointer: coarse) {
        &[data-narrow='true'] {
          ${roomForLineActions(Math.max(props.$lineActionsPx, TOUCH_TARGET_PX), props)}
        }
        &[data-narrow='true'] .reqore-entity-row-line-actions > * > .reqore-button {
          min-height: ${TOUCH_TARGET_PX}px;
        }
      }
    `}

  /* verticalAlign='start', an action beside the label that has an edge (\`alignTopEdges\`) */
  ${({ $topEdge }) =>
    $topEdge &&
    css`
      ${alignTopEdges($topEdge)}

      @media (pointer: coarse) {
        &[data-narrow='true'] {
          ${alignTopEdges($topEdge, TOUCH_TARGET_PX)}
        }
      }
    `}

  ${({ $lineEndGlyph, $padded, $paddingSize }) => {
    if (!$lineEndGlyph) {
      return undefined;
    }
    const room =
      $padded === true || $padded === 'horizontal' ? PADDING_FROM_SIZE[$paddingSize] * 3 : 0;

    return css`
      .reqore-entity-row-actions-end,
      .reqore-entity-row-actions {
        ${endOnContentEdge($lineEndGlyph, room)}
      }

      /* a finger's button (ReqoreRowActionsMenu) */
      @media (pointer: coarse) {
        .reqore-row-actions-menu {
          ${endOnContentEdge(
            { ...$lineEndGlyph, width: Math.max($lineEndGlyph.width, TOUCH_TARGET_PX) },
            room
          )}
        }
      }
    `;
  }}

  ${({ $clickable, theme, $intent, $transparent }) =>
    $clickable &&
    css`
      cursor: pointer;
      @media ${reqoreMedia.hover} {
        &:hover {
          background-color: ${
            $intent
              ? rgba(theme.intents[$intent], $transparent ? 0.04 : 0.1)
              : $transparent
                ? rgba(getPanelHairlineColor(theme), 0.08)
                : rgba(getPanelHairlineColor(theme), 1)
          };
        }
      }
    `}

  ${({ $raised, flat }) => $raised && flat !== false && RaisedElement}

  ${({ disabled }) => disabled && DisabledElement}
`;

interface IStyledIconTileProps {
  $size: TSizes;
  $intent?: TReqoreIntent;
  theme: IReqoreTheme;
}

const StyledIconTile = styled.div<IStyledIconTileProps>`
  width: ${({ $size }) => ICON_TILE_SIZE_FROM_SIZE[$size]}px;
  height: ${({ $size }) => ICON_TILE_SIZE_FROM_SIZE[$size]}px;
  border-radius: ${({ $size }) => RADIUS_FROM_SIZE[$size]}px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background-color: ${({ theme, $intent }) =>
    $intent
      ? rgba(theme.intents[$intent], 0.15)
      : rgba(changeLightness(getMainBackgroundColor(theme), 0.06), 1)};
`;

const StyledBody = styled.div<{ $lineEnd: boolean; $size: TSizes }>`
  display: flex;
  flex-flow: column;
  gap: 2px;
  min-width: 0;

  /* Stacked, a menu at the end of the label's line (\`lineEndMenus\`) is the label line's neighbour
     alone: the label stops a gap short of it, and the lines under it (the description, the
     metadata) run the body's full width, as wide as the stacked actions under them. Beside the
     whole body, it took its width from every line, and each wrapped a button narrower. The
     label's line is as tall as the label: the menu takes no height of its own, centred on the line,
     and its button reaches as far above it as below, over the row's padding and the gap to the
     description. A line as tall as the button made every such row taller than one with no menu. */
  ${({ $lineEnd, $size }) =>
    $lineEnd &&
    css`
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: ${PADDING_FROM_SIZE[$size] * 2}px;

      > * {
        grid-column: 1 / -1;
      }

      > .reqore-entity-row-label {
        grid-column: 1;
        grid-row: 1;
      }

      /* above the lines under it, which may be positioned: the button, and a finger's area around
         it (\`tapArea\`), reach over the description's first line */
      > .reqore-entity-row-actions-end {
        grid-column: 2;
        grid-row: 1;
        align-self: center;
        height: 0;
        align-items: center;
        position: relative;
        z-index: 1;

        /* a fixed button sets its own align-self (flex-start), which would hang it from the
           line's middle */
        > * {
          align-self: center;
        }
      }
    `}
`;

/* The leading mark of a row aligned to its label's first line: as far down as that line is, which is measured
   in the label's own text size. An icon with no tile is centred on the line, which it may be taller than. */
const StyledMark = styled.div<{ $fontSize: string; $onLine: boolean }>`
  display: flex;
  font-size: ${({ $fontSize }) => $fontSize};
  ${({ $onLine }) =>
    $onLine &&
    css`
      height: 1lh;
      align-items: center;
    `}
`;

/* One line of the label's text, by a character with no width, and the actions centred on it. They take no
   height of their own. The character is the box's first item, so the box's baseline is the line's. */
const StyledLineActions = styled.div<{ $fontSize: string }>`
  display: flex;
  align-items: center;
  font-size: ${({ $fontSize }) => $fontSize};

  &::before {
    content: '\\200b';
    width: 0;
  }

  > .reqore-entity-row-actions {
    height: 0;
    align-items: center;

    /* a fixed button sets its own align-self (flex-start), which would hang it from the line's middle */
    > * {
      align-self: center;
    }
  }
`;

const StyledLabelLine = styled.div<{ $wrap: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: ${({ $wrap }) => ($wrap ? 'wrap' : 'nowrap')};
  min-width: 0;
  font-weight: 500;
`;

const ReqoreEntityRow = memo(
  forwardRef<HTMLDivElement, IReqoreEntityRowProps>(
    (
      {
        label,
        description,
        metadata,
        badge,
        icon,
        iconImage,
        avatar,
        iconColor,
        iconProps,
        actions,
        narrowActions = 'row',
        actionsPosition = 'end',
        verticalAlign = 'center',
        actionsMenuLabel,
        intent,
        transparent = false,
        showIcon,
        iconHasBackground,
        padded = true,
        paddingSize,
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
        metadataEffect,
        wrap = true,
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, undefined, undefined, inheritCustomTheme);
      const secondarySize = useMemo(() => getOneLessSize(size), [size]);
      /* A row aligned to its label's first line needs that line as tall as the label's own text: the mark and
         the actions sit on it. */
      const titleLineSize = verticalAlign === 'start' ? size : undefined;
      const descriptionTextEffect = useMemo(
        (): IReqoreEffect => ({ ...getSecondaryTextEffect(theme, 0.7), ...descriptionEffect }),
        [theme, descriptionEffect]
      );

      const hasAvatar = !!avatar && showIcon !== false;
      const hasIcon = !hasAvatar && (showIcon ?? (!!icon || !!iconImage)) && (!!icon || !!iconImage);
      const interactive = !!(rest.onClick || rest.onDoubleClick);
      const hasBadge = badge !== undefined && badge !== null;
      // Default: tile follows opacity. Transparent rows hide the tile so the
      // bare icon does not sit on a tinted square that fights transparency.
      // Explicit prop overrides in either direction.
      const resolvedIconHasBackground = iconHasBackground ?? !transparent;

      /* Track the WRAPPER's own width (not the viewport's) so the grid responds to
         the box the row actually sits in — a narrow drawer on a wide screen. The
         result is stamped as `data-narrow`; an attribute selector rewrites the
         grid so the actions move under the label. Shared with ReqoreSeverityRow. */
      const [containerRef, isNarrow, isPhoneWidth] = useNarrowContainer<HTMLDivElement>();
      // a group's actions one by one (`group`): counted, folded into a menu, or put one to a line
      const flatActions = useMemo(() => (actions ? flattenRowActions(actions) : undefined), [actions]);
      const loneAction = flatActions?.length === 1;
      // Narrow, two or more actions are one menu button only where the caller asks for it.
      const actionsAsMenu = isNarrow && narrowActions === 'menu' && (flatActions?.length ?? 0) > 1;
      /* Narrow, a row that folds two or more into a menu keeps its one action where the menu would be - only
         while its container is wider than a phone. As narrow as a phone, the action goes under the label and
         spans the row like any lone action there. */
      /* A lone destructive action stays at the end of the label's line on a phone too, its icon alone where
         it has one: spanning the row it was a red bar a third of the row's height, under every row
         (`isDestructiveRowAction`). */
      const loneDestructive = loneAction && isDestructiveRowAction(flatActions?.[0]);
      const loneActionAtLineEnd =
        isNarrow &&
        loneAction &&
        ((!isPhoneWidth && narrowActions === 'menu') || (isPhoneWidth && loneDestructive));
      // Narrow and stacked: one to a line. Otherwise narrow, they are a row of buttons under the label.
      const actionsStacked = isNarrow && narrowActions === 'stack';
      /* Under the label, stacked actions and a lone action are the row's width where the row's container is a
         phone's width or narrower - on a phone, or in as narrow a container on any screen - where a full-width
         row is the easiest target there is (Fitts's law). In a container wider than a phone, each is as wide as
         its label. The container is measured, not the screen. */
      const actionsSpanRow =
        isNarrow && isPhoneWidth && (actionsStacked || loneAction) && !loneActionAtLineEnd;
      // an action on a line of its own: it is written out (an icon-only one says its tooltip), and may span it
      const actionsOnTheirOwnLine = actionsStacked || actionsSpanRow;
      /* Stacked, a menu with no words of its own (a "⋯") stays at the end of the label's line, its icon alone;
         the rest are one to a line under the label. */
      const lineEndMenus = useMemo(
        () => (actionsStacked && flatActions ? flatActions.filter(isIconOnlyMenu) : []),
        [actionsStacked, flatActions]
      );
      const stackedActions = useMemo(
        () => (lineEndMenus.length ? flatActions!.filter((action) => !isIconOnlyMenu(action)) : flatActions),
        [flatActions, lineEndMenus]
      );
      // wide, under the words where the row asks for it (`actionsPosition`); narrow, `narrowActions` decides
      const actionsBelow = !isNarrow && actionsPosition === 'below' && !!flatActions?.length;

      // `verticalAlign='start'`, and the actions are beside the label, not under it
      const actionsOnLabelLine =
        verticalAlign === 'start' &&
        !!flatActions?.length &&
        !actionsBelow &&
        (!isNarrow || actionsAsMenu || loneActionAtLineEnd);
      const iconOnLabelLine = verticalAlign === 'start' && hasIcon && !resolvedIconHasBackground;
      // the actions as they are drawn beside the label: a menu of them is one button, as `ReqoreRowActionsMenu`'s
      const besideActions = useMemo(
        (): IReqoreEntityRowAction[] =>
          actionsAsMenu ? [{ icon: 'More2Line', flat: true, minimal: true }] : (actions ?? []),
        [actions, actionsAsMenu]
      );
      const drawnActions = useMemo(
        () =>
          besideActions.map((action) => ({
            px: SIZE_TO_PX[action.size ?? size],
            edgeless: isEdgeless(action, theme, intent),
          })),
        [besideActions, size, theme, intent]
      );
      const hasEdge = actionsOnLabelLine && drawnActions.some(({ edgeless }) => !edgeless);
      const markPx = hasAvatar
        ? AVATAR_SIZE_FROM_SIZE[avatar!.size ?? size]
        : hasIcon && !iconOnLabelLine
          ? ICON_TILE_SIZE_FROM_SIZE[size]
          : 0;
      const topEdge = useMemo(
        (): ITopEdge | undefined =>
          hasEdge
            ? { actions: drawnActions, mark: iconOnLabelLine ? '1lh' : `${markPx}px`, markPx }
            : undefined,
        [hasEdge, drawnActions, iconOnLabelLine, markPx]
      );
      const lineActionsPx =
        actionsOnLabelLine && !hasEdge ? Math.max(...drawnActions.map(({ px }) => px)) : undefined;

      /* The last thing at the end of the row, or of the label's line: an icon with no edge, which ends where the
         row's content does (`endOnContentEdge`). */
      const actionsAtRowEnd =
        !!flatActions?.length && !actionsBelow && (!isNarrow || actionsAsMenu || loneActionAtLineEnd);
      const lastAction = lineEndMenus.length
        ? lineEndMenus[lineEndMenus.length - 1]
        : actionsAtRowEnd
          ? besideActions[besideActions.length - 1]
          : undefined;
      const lineEndIcon =
        lastAction && isIconOnly(lastAction) && isEdgeless(lastAction, theme, intent)
          ? lastAction.icon
          : undefined;
      const getLineEndSvg = useCallback(
        () =>
          // a loading action draws another icon meanwhile
          lastAction?.loading
            ? undefined
            : Array.from(
                containerRef.current?.querySelectorAll<SVGSVGElement>(
                  '.reqore-entity-row-actions-end .reqore-button svg, .reqore-entity-row-actions .reqore-button svg'
                ) ?? []
              ).pop(),
        [containerRef, lastAction]
      );
      const glyphEnd = useGlyphEnd(lineEndIcon, getLineEndSvg);
      const lineEndGlyph = useMemo((): ILineEndGlyph | undefined => {
        if (!lineEndIcon) {
          return undefined;
        }
        const buttonSize = lastAction!.size ?? size;
        const compact = lastAction!.compact ?? theme.buttons?.compact ?? true;
        const padding = lastAction!.square
          ? 0
          : (compact ? CONTROL_VERTICAL_PADDING_FROM_SIZE : CONTROL_HORIZONTAL_PADDING_FROM_SIZE)[
              buttonSize
            ];

        return {
          width: Math.max(SIZE_TO_PX[buttonSize], ICON_FROM_SIZE[buttonSize] + padding * 2),
          reach: ICON_FROM_SIZE[buttonSize] * INACTIVE_ICON_SCALE * (glyphEnd - 0.5),
          padding,
          tapArea: getTapAreaSize(lastAction!.tapArea ?? lineEndMenus.length > 0),
        };
      }, [lineEndIcon, lastAction, size, theme, glyphEnd, lineEndMenus]);
      const labelTextSize = labelEffect?.textSize ?? size;
      const labelFontSize = isStringSize(labelTextSize)
        ? `${getTextSize(theme, labelTextSize as TSizes)}px`
        : labelTextSize;

      const resolvedIconColor: TReqoreEffectColor = useMemo(() => {
        if (iconColor) return iconColor;
        if (intent) return theme.intents[intent] as TReqoreEffectColor;
        return getReadableColorOnFill(theme, true, !transparent) as TReqoreEffectColor;
      }, [iconColor, intent, theme, transparent]);

      const renderAction = (
        {
          actions: subActions,
          actionsProps,
          shortLabel,
          // read for a lone action (`loneDestructive`), never drawn by the button
          destructive: _destructive,
          group,
          ...action
        }: IReqoreEntityRowAction,
        idx: number | string,
        // at the end of the label's line (a stacked row's "⋯"), never on a line of its own
        atLineEnd = false
      ): React.ReactNode => {
        const onItsOwnLine = actionsOnTheirOwnLine && !atLineEnd;
        /* A group is drawn joined, as a panel's is (`IReqorePanelAction.group`): one outline, the buttons
           touching. One to a line, its actions are already listed one by one. */
        if (group?.length) {
          return (
            <ReqoreControlGroup
              key={idx}
              stack
              intent={action.intent}
              customTheme={action.customTheme}
              size={action.size ?? size}
              fixed={action.fixed}
              fluid={action.fluid}
              className={[action.className, 'reqore-entity-row-action-group'].filter(Boolean).join(' ')}
            >
              {group.map((child, inGroup) => renderAction(child, `${idx}-${inGroup}`))}
            </ReqoreControlGroup>
          );
        }

        /* At the end of a narrow row's label line, an action says its short label, or is its icon
         alone where it has a tooltip (`getCompactRowAction`): a long label took the line's room.
         On a line of its own, and wide, it says its label. */
        const compact = loneActionAtLineEnd
          ? getCompactRowAction({ ...action, shortLabel })
          : undefined;

        return subActions?.length ? (
          // An action carrying sub-actions is a menu, not a button — same
          // contract as ReqorePanel. The click is stopped here because the row
          // itself is commonly clickable: opening the menu must not also
          // trigger the row.
          <ReqoreDropdown
            key={idx}
            fixed
            size={size}
            intent={action.intent ?? intent}
            // at the end of the label's line, drawn its size: a finger's area around it instead
            tapArea={atLineEnd || undefined}
            {...action}
            {...actionsProps}
            /* On a line of its own (stacked, or a lone action spanning the row), a menu is a button like the
             others (the row's width in a phone-width container), and an icon-only one says what it is: its
             tooltip is its label, as a finger gets no tooltip to read. Stacked, an icon-only
             menu stays at the end of the label's line instead (`lineEndMenus`). */
            {...(onItsOwnLine
              ? {
                  ...ownLineRowActionProps(actionsSpanRow),
                  fixed: !actionsSpanRow,
                  label: hasRowActionLabel(action.label)
                    ? action.label
                    : getRowActionLabel({ tooltip: action.tooltip }),
                }
              : {})}
            {...compact}
            items={subActions.filter(isSubActionShown)}
            onClick={stopRowClick}
          />
        ) : (
          <ReqoreButton
            key={idx}
            size={size}
            intent={action.intent ?? intent}
            {...action}
            {...(onItsOwnLine ? ownLineRowActionProps(actionsSpanRow) : {})}
            {...compact}
            // After the spread, so it wraps the consumer's handler rather
            // than being replaced by it. Applied even to an action with no
            // handler of its own: an action button is a control, and a click
            // that lands on one should never read as a click on the row.
            // Without it both fire, and an action that toggles what the row
            // toggles cancels itself out. Matches ReqoreSeverityRow.
            onClick={withStoppedPropagation<HTMLButtonElement>(action.onClick)}
          >
            {/* Stacked, an icon-only action is a button of its own line: its tooltip is its
              label, as a finger gets no tooltip to read. */}
            {compact
              ? compact.label
              : hasRowActionLabel(action.label)
                ? action.label
                : onItsOwnLine
                  ? getRowActionLabel({ tooltip: action.tooltip })
                  : undefined}
          </ReqoreButton>
        );
      };

      const markElement = hasAvatar ? (
        <ReqoreAvatar
          size={size}
          label={typeof label === 'string' ? label : undefined}
          {...avatar}
          className={`reqore-entity-row-avatar ${avatar?.className || ''}`.trim()}
        />
      ) : hasIcon ? (
        resolvedIconHasBackground ? (
          <StyledIconTile
            theme={theme}
            $intent={intent}
            $size={size}
            className='reqore-entity-row-icon-tile'
          >
            <ReqoreIcon
              {...iconProps}
              icon={icon}
              image={iconImage}
              size={size}
              color={resolvedIconColor}
            />
          </StyledIconTile>
        ) : (
          <ReqoreIcon
            {...iconProps}
            icon={icon}
            image={iconImage}
            size={size}
            color={resolvedIconColor}
            className={`reqore-entity-row-icon ${iconProps?.className || ''}`.trim()}
          />
        )
      ) : null;

      const actionsElement = actionsAsMenu ? (
        <ReqoreRowActionsMenu
          className='reqore-entity-row-actions'
          actions={flatActions}
          size={size}
          intent={intent}
          label={actionsMenuLabel}
          rowLabel={rowLabelText(label)}
        />
      ) : stackedActions?.length ? (
        <ReqoreControlGroup
          gapSize='small'
          className='reqore-entity-row-actions'
          /* narrow and stacked: one to a line, each the row's width in a container a phone's width or
             narrower and as wide as its label in a wider one; narrow in a row: as wide as they are, onto
             another line where they do not fit - a lone one the row's width as narrow as a phone */
          vertical={actionsStacked}
          fluid={actionsSpanRow}
          wrap={(isNarrow || actionsBelow) && !actionsStacked && !loneActionAtLineEnd}
        >
          {(actionsStacked ? stackedActions : actions!).map((action, idx) => renderAction(action, idx))}
        </ReqoreControlGroup>
      ) : null;

      return (
        <StyledContainer ref={containerRef} $fluid={fluid} className='reqore-entity-row-container'>
          <ReqoreTooltipComponent
            // A div, not the effect's span: the row holds blocks, which a span may not.
            as='div'
            data-narrow={isNarrow || undefined}
            data-actions={
              !isNarrow || !flatActions?.length ? undefined
              : actionsAsMenu ? 'menu'
              : loneActionAtLineEnd ? 'end'
              : actionsStacked ? 'stack'
              : 'row'
            }
            data-actions-position={actionsBelow ? 'below' : undefined}
            data-line-end-menu={lineEndMenus.length ? true : undefined}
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
            disabled={disabled}
            $hasIcon={hasIcon || hasAvatar}
            // an avatar is as wide as its own size, not the icon tile's
            $iconHasBackground={hasAvatar ? false : resolvedIconHasBackground}
            $padded={padded}
            $paddingSize={paddingSize ?? size}
            $verticalAlign={verticalAlign}
            $lineActionsPx={lineActionsPx}
            $topEdge={topEdge}
            $lineEndGlyph={lineEndGlyph}
            $iconOnLine={iconOnLabelLine}
            effect={effect}
            className={`${className || ''} reqore-entity-row`}
          >
            {markElement && (actionsOnLabelLine || iconOnLabelLine) ? (
              <StyledMark
                $fontSize={labelFontSize}
                $onLine={iconOnLabelLine}
                className='reqore-entity-row-mark'
              >
                {markElement}
              </StyledMark>
            ) : (
              markElement
            )}
            <StyledBody
              className='reqore-entity-row-body'
              $lineEnd={lineEndMenus.length > 0}
              $size={size}
            >
              <StyledLabelLine $wrap={wrap} className='reqore-entity-row-label'>
                <ReqoreRowText wrap={wrap} size={titleLineSize}>
                  <ReqoreSpan size={size} effect={labelEffect}>
                    {label}
                  </ReqoreSpan>
                </ReqoreRowText>
                {hasBadge && <ButtonBadge size={size} content={badge} margin='none' />}
              </StyledLabelLine>
              {lineEndMenus.length > 0 && (
                <ReqoreControlGroup gapSize='small' className='reqore-entity-row-actions-end'>
                  {lineEndMenus.map((action, idx) => renderAction(action, `end-${idx}`, true))}
                </ReqoreControlGroup>
              )}
              {description && (
                <ReqoreRowText wrap={wrap}>
                  <ReqoreP
                    as={getReqoreTextElement(description)}
                    size={secondarySize}
                    effect={descriptionTextEffect}
                    className='reqore-entity-row-description'
                  >
                    {description}
                  </ReqoreP>
                </ReqoreRowText>
              )}
              {metadata && (
                <ReqoreRowText wrap={wrap}>
                  <ReqoreSpan
                    size={secondarySize}
                    effect={{ opacity: 0.5, ...metadataEffect }}
                    className='reqore-entity-row-metadata'
                  >
                    {metadata}
                  </ReqoreSpan>
                </ReqoreRowText>
              )}
            </StyledBody>
            {actionsOnLabelLine && !hasEdge ? (
              <StyledLineActions
                $fontSize={labelFontSize}
                className='reqore-entity-row-line-actions'
              >
                {actionsElement}
              </StyledLineActions>
            ) : (
              actionsElement
            )}
          </ReqoreTooltipComponent>
        </StyledContainer>
      );
    }
  )
);

export default ReqoreEntityRow;
