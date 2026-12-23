import { IReqoreMarqueeOptions } from '../hooks/useMarqueeOnHover';
import { TReqoreWindowSizeClass } from '../constants/breakpoints';
import { createContext } from 'use-context-selector';
import { IReqoreErrorBoundaryProps } from '../components/ErrorBoundary';
import { DEFAULT_THEME, IReqoreTheme } from '../constants/theme';
import { scheduleOnTimer, TReqoreSchedule } from '../helpers/schedule';
import type {
  IReqoreConfirmationModal,
  IReqoreModal,
  IReqoreModalFromProps,
  IReqoreNotificationData,
  TReqoreCustomModal,
} from '../containers/ReqoreProvider';

/** The widths a modal takes when it passes none of its own (`dialogWidth`). */
export interface IReqoreDialogWidths {
  /** An ordinary dialog: a form, a confirmation, a message. */
  form?: string;
  /** A dialog that says it is wide (`ReqoreModal wide`): a table, a diff, a picker of many. */
  wide?: string;
}

/** What every panel does when it says nothing of its own (`options.panel`). */
export interface IReqorePanelDefaults {
  /**
   * The lines a panel's description is cut at when the panel passes no `descriptionMaxLines` of
   * its own; `0` shows every description whole. Unset, a panel's own default (2) holds.
   */
  descriptionMaxLines?: number;
}

/** What every drawer and modal does when it says nothing of its own. */
export interface IReqoreDrawerDefaults {
  /**
   * Whether an open drawer or modal holds the page under it still (`lockPageScroll`). Unset,
   * neither does.
   */
  lockPageScroll?: boolean;
}

/** Narrower dialog widths for `options.dialogWidth`: a form reads at 720px, a wide dialog at 960px. */
export const NARROW_DIALOG_WIDTHS: Required<IReqoreDialogWidths> = { form: '720px', wide: '960px' };

export interface IReqoreContext {
  readonly confirmAction: (data: IReqoreConfirmationModal) => void;
  /**
   * The toasts on screen now. One array for the provider's life, kept current in place: a toast coming or going
   * does not give the context a new value, so it re-renders nothing that reads the context.
   */
  readonly notifications?: IReqoreNotificationData[] | null;
  readonly addNotification?: (data: IReqoreNotificationData) => any;
  readonly addModal?: (
    modal: IReqoreModalFromProps | TReqoreCustomModal,
    id?: string,
    options?: IReqoreModal['options']
  ) => string;
  readonly removeModal?: (id: string) => void;
  readonly removeNotification?: (id: string) => any;
  /** A phone: the window is narrower than 600px (`windowSizeClass` 'compact'). */
  readonly isMobile?: boolean;
  /** A tablet: 600-1199px (`windowSizeClass` 'medium' or 'expanded'). */
  readonly isTablet?: boolean;
  /** A phone or a tablet: narrower than 1200px. */
  readonly isMobileOrTablet?: boolean;
  /**
   * The window's size class, Material 3's: `compact` (< 600px, a phone), `medium` (600-839),
   * `expanded` (840-1199), `large` (1200-1599, a desktop), `extraLarge` (>= 1600). The numbers
   * are `REQORE_BREAKPOINTS`, and `reqoreMedia` gives the same classes as CSS media queries.
   * In jsdom, where no query can be answered, it is `extraLarge` (every flag above false).
   */
  readonly windowSizeClass?: TReqoreWindowSizeClass;
  /**
   * Whether the primary pointer can hover — `true` for a mouse, `false` for touch.
   *
   * Distinct from `isMobile`, which is a WIDTH question: a narrow desktop window
   * still hovers, and a large tablet still does not. Any affordance revealed on
   * `:hover` needs this instead, because a touch device never fires `:hover` and
   * the control would be permanently unreachable there — move it into a menu (or
   * show it unconditionally) when this is `false`.
   *
   * Defaults to `true` where the query cannot be evaluated (SSR, tests), so
   * hover-gated UI keeps its desktop behaviour rather than degrading.
   * @default true
   */
  readonly isHoverCapable?: boolean;
  readonly getAndIncreaseZIndex?: () => number;
  readonly uiScale?: number;
  readonly animations?: {
    readonly buttons?: boolean;
    readonly dialogs?: boolean;
    readonly popovers?: boolean;
    /**
     * Truncated (ellipsized) text scrolls into view once the pointer has rested
     * on it for a moment (450ms) — right to left, easing out at the end, holding
     * for a moment, snapping back and repeating — so a clipped label, tag, cell,
     * title or heading can be read in place. Applies to every element in the document whose
     * `text-overflow: ellipsis` is actually hiding something; pointer devices
     * only, never under `prefers-reduced-motion`. `false` turns it off, an
     * object tunes the delay, speed and pauses; one element (with its descendants)
     * opts out with `data-reqore-marquee="false"`.
     * @default true
     */
    readonly marquee?: boolean | IReqoreMarqueeOptions;
  };
  readonly tooltips?: {
    /**
     * Delay in ms before showing the tooltip
     * @default 0
     * Works only for `hover` handler
     * */
    delay?: number;
  };
  /**
   * When `true`, every `<ReqoreIcon />` rendered without an explicit `glow` prop
   * receives a subtle drop-shadow glow using its resolved colour. Individual icons
   * can opt out with `glow={false}`.
   * @default false
   */
  readonly glowingIcons?: boolean;
  /**
   * When `true` (the default), buttons and inputs that declare a keyboard
   * `shortcut` / `focusRules` shortcut render a badge-style hint. Set to `false`
   * to hide all shortcut hints app-wide. Individual controls can still opt out
   * with `shortcutHint={false}`.
   * @default true
   */
  readonly shortcutHints?: boolean;
  /**
   * How much the page behind a modal's or drawer's backdrop is blurred, in px, when the modal or
   * drawer passes no `blur` of its own. Decided once for an app (`options.backdropBlur`) so every
   * dialog softens what is behind it the same way. Unset: no blur.
   */
  readonly backdropBlur?: number;
  /**
   * A modal's or drawer's own panel opacity (0–1) when it passes no `opacity` of its own. Below
   * 1 the panel is frosted glass: see-through, and blurred by `dialogBlur`. Unset: solid.
   */
  readonly dialogOpacity?: number;
  /**
   * The width a modal takes when it passes no `width` of its own: `form` for an ordinary dialog,
   * `wide` for one that says it is wide (`ReqoreModal wide`). Unset, a modal is `80vw` as before,
   * which is about 2,100px on a wide screen. `NARROW_DIALOG_WIDTHS` is one such pair
   * (720px, 960px). A dialog's own `width` still wins.
   */
  readonly dialogWidth?: IReqoreDialogWidths;
  /**
   * How much a see-through modal or drawer panel blurs what shows through it, in px. Applies
   * only below an opacity of 1 (a solid panel has nothing to blur). Unset: no frost.
   */
  readonly dialogBlur?: number;
  /** What every panel does when it says nothing of its own: `descriptionMaxLines`. */
  readonly panel?: IReqorePanelDefaults;
  /** What every drawer and modal does when it says nothing of its own: `lockPageScroll`. */
  readonly drawers?: IReqoreDrawerDefaults;
  readonly customPortalId?: string;
  readonly closePopoversOnEscPress?: boolean;
  readonly closeModalsOnEscPress?: boolean;
  /**
   * The dialogs Escape can close, the top-most last. One array kept current in place, like `notifications`:
   * opening or closing a dialog does not give the context a new value.
   */
  readonly escClosableModals?: string[];
  readonly addEscClosableModal?: (id: string) => void;
  readonly removeEscClosableModal?: (
    id: string,
    onRemove?: () => void,
    confirmOnClose?: boolean | IReqoreConfirmationModal
  ) => void;
  readonly latestZIndex?: number;
  readonly errorBoundaryOptions?: Partial<IReqoreErrorBoundaryProps>;
  /**
   * How Reqore does something after a while (a rail's label dwell): the machine's clock by default. An app's tests
   * and stories give their own clock, so it happens when they say (`TReqoreSchedule`).
   */
  readonly schedule?: TReqoreSchedule;
  theme: IReqoreTheme;
}

export default createContext<IReqoreContext>({
  confirmAction: null,
  notifications: null,
  addNotification: null,
  removeNotification: null,
  addModal: null,
  removeModal: null,
  animations: {
    buttons: true,
    dialogs: true,
  },
  closePopoversOnEscPress: true,
  closeModalsOnEscPress: true,
  shortcutHints: true,
  backdropBlur: undefined,
  dialogOpacity: undefined,
  dialogWidth: undefined,
  dialogBlur: undefined,
  panel: undefined,
  drawers: undefined,
  escClosableModals: [],
  addEscClosableModal: null,
  removeEscClosableModal: null,
  theme: DEFAULT_THEME,
  uiScale: 1,
  schedule: scheduleOnTimer,
});
