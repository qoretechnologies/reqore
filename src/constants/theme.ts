import { IReqoreEffect, TReqoreEffectColor, TReqoreHexColor } from '../components/Effect';
import { Colors } from './colors';
import { TReqoreFontFamilyShorthand } from './fonts';
import { TSizes } from './sizes';

export interface IReqoreSidebarTheme {
  main?: TReqoreHexColor;
  color?: TReqoreHexColor;
  border?: TReqoreHexColor;
  item?: {
    color?: TReqoreHexColor;
    background?: TReqoreHexColor;
    border?: TReqoreHexColor;
    hoverColor?: TReqoreHexColor;
    hoverBackground?: TReqoreHexColor;
    activeColor?: TReqoreHexColor;
    activeBackground?: TReqoreHexColor;
  };
  subItem?: {
    color?: TReqoreHexColor;
    border?: TReqoreHexColor;
    background?: TReqoreHexColor;
    hoverColor?: TReqoreHexColor;
    hoverBackground?: TReqoreHexColor;
    activeColor?: TReqoreHexColor;
    activeBackground?: TReqoreHexColor;
  };
  icon?: {
    color?: TReqoreHexColor;
    hoverColor?: TReqoreHexColor;
    activeColor?: TReqoreHexColor;
  };
  section?: {
    background?: TReqoreHexColor;
  };
}

export interface IReqoreBreadcrumbsTheme {
  main?: TReqoreHexColor;
  item?: {
    color?: TReqoreHexColor;
    hoverColor?: TReqoreHexColor;
    activeColor?: TReqoreHexColor;
  };
}

export interface IReqoreNavbarTheme {
  main?: TReqoreHexColor;
  color?: TReqoreHexColor;
  border?: TReqoreHexColor;
  background?: TReqoreHexColor;
  hoverColor?: TReqoreHexColor;
}

/**
 * The surface panels and panel-like containers are painted on, and the hairline they are edged
 * with. Unset, both are derived from `main` as they always were (on a dark theme the panel comes
 * out a shade DARKER than the page). Set, a panel can sit one step above the page with a
 * neutral 1px edge — one decision for every surface instead of a `customTheme` on each.
 *
 * Read by ReqorePanel (and so ReqoreDrawer, ReqoreModal and ReqoreTable), ReqoreStatistic,
 * ReqoreAccordion, ReqoreCallout, ReqoreCollection items, ReqoreFeatureCard, ReqoreMenu,
 * ReqoreTestimonial, ReqoreTier, ReqoreEntityRow and ReqoreSeverityRow, and by table row lines.
 *
 * A component whose surface is customised — a `customTheme` with a `main`, an `intent`, or a
 * custom theme inherited from an ancestor — keeps deriving its colours from that, as before.
 */
export interface IReqorePanelTheme {
  /** The panel surface. */
  main?: TReqoreHexColor;
  /** The 1px hairline on the panel's edge and between its rows. */
  border?: TReqoreHexColor;
  /**
   * The corner radius, in px, of every rounded panel that names no `radiusSize` — one curve
   * for every card on the page, decided once. Unset, a panel keeps the `normal` radius.
   */
  radius?: number;
}

/**
 * The px every `size` renders its text at, decided once for the whole app. Each table names only
 * the sizes it changes; a size it leaves out — and every size when `typeScale` is unset — keeps
 * Reqore's own value (`TEXT_FROM_SIZE`, `CONTROL_TEXT_FROM_SIZE`, `TAG_TEXT_FROM_SIZE`), so a
 * theme without it renders exactly as before.
 *
 * What a component derives from its text size (a feature card's title at 1.4×, a data view's
 * secondary line a pixel smaller, the width a tab list measures a label at) is derived from the
 * theme's value. Box heights are not type: a button, an input, a tag or a table row keeps its
 * height from the size, and its text is centred in it.
 */
export interface IReqoreTypeScale {
  /**
   * px per size for running text: ReqoreP, ReqoreSpan, ReqoreLink, table cells,
   * panel/accordion/callout/bubble/notification/dataview text, `effect.textSize` given as a
   * size name (which is how table header cells are sized: one size below the table's).
   */
  text?: Partial<Record<TSizes, number>>;
  /**
   * px per size for controls: buttons, inputs, textareas, tabs, checkboxes, segmented control,
   * progress, a tag's actions.
   */
  control?: Partial<Record<TSizes, number>>;
  /** px per size for tags, badges and keyboard keys. */
  tag?: Partial<Record<TSizes, number>>;
  /**
   * px per heading level (1-6): ReqoreHeading and ReqoreH1-H6, and the title of a panel, card,
   * drawer or modal, which is a heading at the level its size names (a `normal` panel's title is
   * level 3). A level left out is Reqore's own: 30, 24, 19, 14, 11, 8.
   */
  heading?: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, number>>;
  /** The weight every heading is drawn in. Unset, the browser's bold (700), as before. */
  headingWeight?: number;
  /**
   * px of a display heading (`ReqoreHeading appearance='display'`), a page's one hero headline above the
   * heading scale. Unset, 48 (`DISPLAY_TEXT_PX`).
   */
  display?: number;
  /** px of a display heading in a compact window (a phone, below 600px). Unset, 32 (`DISPLAY_COMPACT_TEXT_PX`). */
  displayCompact?: number;
  /** The weight a display heading is drawn in. Unset, `headingWeight`, else the browser's bold. */
  displayWeight?: number;
  /**
   * px of a drawer's or a modal's own title, which is a heading at its panel's level like a card's
   * title (level 3 for a normal one): a theme can draw a dialog's title a step above a card's
   * (20 against 16). Unset, a dialog's title is its level's px, as a card's is.
   */
  dialogHeading?: number;
  /**
   * Unitless line height for running text, set where `theme.fontFamily` is set (the layout
   * wrapper and the portal popovers, modals and drawers render into) and inherited from there.
   * Unset, neither names one: the browser's `normal` applies, as before.
   */
  lineHeight?: number;
}

export interface IReqoreTheme {
  main: TReqoreHexColor;
  originalMain?: TReqoreHexColor;
  text?: {
    color?: TReqoreHexColor;
    dim?: boolean;
    /**
     * The color of secondary text, the words under or beside the primary ones: a panel's, a row's
     * and a callout's description, a statistic's label and description, Markdown prose. Unset,
     * each draws its words in the readable color at its own opacity, as before. Used only where
     * it reads (3:1) on the surface it is drawn on, so a component on a light custom surface keeps
     * its own. (`getSecondaryTextColor`, `getSecondaryTextEffect`.)
     */
    secondary?: TReqoreHexColor;
  };
  /**
   * The font Reqore renders in — set on the layout wrapper and the portal that popovers, modals
   * and drawers render into, and inherited from there by the text inside, buttons and inputs
   * included. Accepts the `'mono'` / `'system'` shorthands of `effect.fontFamily` or any CSS
   * font stack.
   *
   * Tags and textareas are excluded: `ReqoreTag` (badges included) and the
   * `ReqoreKeyboardShortcut` keys keep the platform UI font (`system-ui`), and `ReqoreTextarea`
   * keeps the browser's `monospace`. `effect.fontFamily` still picks a font for one of them.
   *
   * Unset (the default), the wrapper and the portal name no font: the page's font reaches them.
   */
  fontFamily?: TReqoreFontFamilyShorthand | string;
  /** Text sizes and line height for the whole app. See `IReqoreTypeScale`. */
  typeScale?: IReqoreTypeScale;
  intents: IReqoreIntents;
  sidebar?: IReqoreSidebarTheme;
  notifications: IReqoreIntents;
  popover?: {
    main: TReqoreHexColor;
  };
  /** Surface and hairline for panels and panel-like containers. See `IReqorePanelTheme`. */
  panel?: IReqorePanelTheme;
  /**
   * Whether the small labels Reqore names things with — a statistic's label, a menu's group
   * heading, a stacked bar's segment labels, a description list's row labels, a collection's
   * group headers, a switch's on / off text, a progress bar's target label, a data view's type
   * tags, a spacer's label — are set in tracked uppercase (`useUppercaseLabels()`). Default `true` (unchanged). A theme that sets every label in sentence
   * case sets `false` once here, instead of overriding each component at every
   * call site — which is how one app ended up with uppercase headings in the menus nobody had
   * reached yet. A component's own `uppercase` prop or effect still wins.
   */
  uppercaseLabels?: boolean;
  /**
   * How a message (`ReqoreMessage`) shows its intent. `'tint'` (the default, unchanged): the
   * box is filled with a shade of the intent and edged in it. `'panel'`: the box sits on the
   * panel surface (`theme.panel`) with the panel hairline, a quiet callout — the intent is
   * on the icon, and a danger or warning message carries a soft glow in its top-left corner. A
   * theme that keeps colour for state sets it once here, instead of restyling every message.
   */
  messageSurface?: 'tint' | 'panel';
  /**
   * Whether the data viewers colour what they show by its type: a tree's keys blue and its
   * values by type (a boolean green or red, a number blue), a data view's value chips by type.
   * Default `true` (unchanged). `false` draws keys as quiet labels and values as plain text,
   * for an app whose colours each mean something (green "healthy"), where a value painted green
   * reads as a verdict it is not. Decided once here; a component's own prop still wins
   * (`ReqoreTree` `colorByType`, `ReqoreDataView` `colorValuesByType`).
   */
  colorDataByType?: boolean;
  /**
   * The intent of the primary action in the dialogs Reqore draws itself — the tree editor's Save,
   * the confirm dialog's confirm when the action is not dangerous. Unset, each dialog keeps its
   * own (the tree's Save is `success`). An app whose primary is not green sets it once here,
   * instead of finding each dialog.
   */
  primaryActionIntent?: TReqoreIntent;
  /**
   * How a switch (`ReqoreCheckbox asSwitch`) shows that it is on. `'tint'` (the default,
   * unchanged): the track takes a lighter shade of the switch's intent. `'filled'`: an on switch's
   * track is filled with the text colour — white on a dark theme — and its knob is the surface,
   * so on and off read apart without a colour. Decided once here for every switch in the app.
   */
  switchOnLook?: 'tint' | 'filled';
  /**
   * How a reveal (`ReqoreCollapsibleContent`) is drawn. `'button'` (the default, unchanged): its
   * button sits inside the fade, over the last lines in view, as a bordered button. `'quiet'`:
   * it sits below the clipped content, on its own line, so it never covers it
   * (`buttonPlacement='below'`, unless a reveal sets its own), and it is the quiet inline action
   * under what it reveals: no border, no fill, its words in the text's weight. Decided once here,
   * so a reveal nobody remembered to set does not cover its content.
   */
  revealLook?: 'button' | 'quiet';
  header?: IReqoreNavbarTheme;
  footer?: IReqoreNavbarTheme;
  breadcrumbs?: IReqoreBreadcrumbsTheme;
  buttons?: IReqoreCustomTheme;
}

export interface IReqoreCustomTheme {
  /**
   * As `theme.buttons.main`: the surface of every button that has no intent and no surface of
   * its own (a `customTheme` main, given or inherited) — table header cells included, which are
   * buttons. Unset, a button is `main` a step lighter, as before. (`text` is not read.)
   */
  main?: TReqoreEffectColor;
  text?: {
    color?: TReqoreEffectColor;
    dim?: boolean;
  };
  /**
   * The px its sizes draw text at, for this component and everything inside it, as a theme's
   * `typeScale` is for the whole app; the sizes it leaves out keep the theme's. A form given
   * `{ typeScale: { control: { small: 14 } } }` draws its small (32px) controls' words at 14px.
   * A panel or a control group passes it down without its colours, and a component inside with a
   * `customTheme` of its own keeps it unless it sets its own. Without it nothing changes.
   */
  typeScale?: IReqoreTypeScale;
  effect?: IReqoreEffect;
  compact?: boolean;
  /**
   * As `theme.buttons.intentLook`: how a button with an intent draws it, per intent. `'fill'`
   * (the default) paints the button in the intent. `'text'` keeps the ordinary button and says the
   * intent in its words and icons, in the intent's colour made readable on the button: such a
   * theme's destructive button is red words on a plain button, not a red block. A `'text'` button
   * with no label (an icon-only bin) is the ordinary button at rest and takes the intent's colour
   * only under the pointer — a row of bins is not a row of red.
   * `'outline'` keeps the ordinary fill too, and draws the intent at rest on a labelled button:
   * its words and icons in the intent's readable colour and a border in the intent — a
   * destructive control that says so before anyone points at it, without being a block of
   * colour. An icon-only `'outline'` button (no label, no children) is its icon in the intent's
   * colour and nothing else, at rest, under the pointer and disabled: no border, no fill, so a
   * row of bins is a row of red icons, not of red boxes. The keyboard's focus ring stays.
   */
  intentLook?: Partial<Record<TReqoreIntent, 'fill' | 'text' | 'outline'>>;
}

export interface IReqoreIntents {
  info?: TReqoreHexColor;
  success?: TReqoreHexColor;
  pending?: TReqoreHexColor;
  warning?: TReqoreHexColor;
  danger?: TReqoreHexColor;
  muted?: TReqoreHexColor;
  black?: TReqoreHexColor;
  white?: TReqoreHexColor;

  custom1?: TReqoreHexColor;
  custom2?: TReqoreHexColor;
  custom3?: TReqoreHexColor;
  custom4?: TReqoreHexColor;
  custom5?: TReqoreHexColor;
}

export const DEFAULT_INTENTS: IReqoreIntents = {
  info: Colors.BLUE,
  success: Colors.GREEN,
  pending: Colors.YELLOW,
  warning: Colors.ORANGE,
  danger: Colors.RED,
  muted: Colors.GRAY,
  black: Colors.DARK,
  white: Colors.LIGHT,

  custom1: Colors.GRAY,
  custom2: Colors.GRAY,
  custom3: Colors.GRAY,
  custom4: Colors.GRAY,
  custom5: Colors.GRAY,
};

export type TReqoreIntent = keyof IReqoreIntents;

export const DEFAULT_THEME: IReqoreTheme = {
  main: Colors.DARK_THEME,
  text: {
    dim: true,
  },
  intents: DEFAULT_INTENTS,
  notifications: {},
};

export const ReqoreIntents: { [key: string]: TReqoreIntent } = {
  INFO: 'info',
  SUCCESS: 'success',
  PENDING: 'pending',
  WARNING: 'warning',
  DANGER: 'danger',
  MUTED: 'muted',
  BLACK: 'black',
  WHITE: 'white',
  CUSTOM1: 'custom1',
  CUSTOM2: 'custom2',
  CUSTOM3: 'custom3',
  CUSTOM4: 'custom4',
  CUSTOM5: 'custom5',
};
