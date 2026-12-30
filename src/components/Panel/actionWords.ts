import type { IReqorePanelAction, IReqorePanelBottomAction } from '.';

/**
 * Which of a bar's actions keep their words. Decided from widths alone, each taken once with the action's words and
 * once as its icon: never from what the bar draws at the moment, so the same widths always give the same answer and
 * the bar cannot go back and forth.
 */

/** What an action is to its bar, which says what it gives up and when. */
export type TPanelActionRole = 'main' | 'destructive' | 'plain';

/** The least a title keeps (or its whole width, when shorter) before the main action beside it loses its words. */
export const TITLE_LEAST_WIDTH = 200;

/** The most actions a bottom bar stacks, each as wide as the bar, where their words do not fit on its line. */
export const STACKED_ACTIONS_MAX = 3;

export interface IMeasuredPanelAction {
  role: TPanelActionRole;
  /** Its width with its words (or as it is always drawn). */
  words: number;
  /** Its width as its icon alone; undefined where it never loses its words. */
  icon?: number;
  /** Its width with its words and no icon; undefined where that is no form of it. */
  bare?: number;
  /**
   * The width it is drawn at where the bar has the room, for a control that can narrow to `words` (a search): what a
   * line breaks on, so what decides whether the actions stay beside the title.
   */
  whole?: number;
  /** Whether it may go into the bar's "⋯" (a destructive action and the main one only where nothing else helps). */
  folds?: boolean;
}

export interface IPanelActionWords {
  /** Every action as wide as the bar, one under the other, with its words. */
  stacked: boolean;
  /** The actions drawn as their icon alone, by index. */
  icons: number[];
  /** The actions drawn with their words and without their icon, by index. */
  bare: number[];
  /** The actions in the bar's "⋯", by index, as the menu lists them: the main one first, a destructive one last. */
  folded: number[];
}

export interface IActionBar {
  actions: IMeasuredPanelAction[];
  /** The px between two of the bar's controls. */
  gap: number;
  /** The width of the "⋯". */
  menu: number;
  /** The px inside the bar's padding. */
  room: number;
}

export interface ITitleActionBar extends IActionBar {
  /** The title's whole width on one line; 0 where the bar has none. */
  title: number;
  /** The px between the title and the actions, where it is not the actions' own gap. */
  titleGap?: number;
  /** What the title's badges take beside it, their gaps with them. */
  badges?: number;
  /** The least the actions take beside the title, whatever they need (a search in them fills half the bar). */
  share?: number;
}

/**
 * The least a title that has to share its line keeps before the main action, the last to leave the row, goes into the
 * menu too, where it has its words.
 */
export const TITLE_LAST_WIDTH = TITLE_LEAST_WIDTH / 2;

/** Canvas, layout and a scaled box disagree by a fraction of a px: a row is too wide only past this. */
const FIT_SLACK_PX = 0.5;

const isDestructive = ({ destructive, intent, group }: IReqorePanelAction): boolean =>
  destructive === true || intent === 'danger' || !!group?.some(isDestructive);

/** An intent that asks for the eye: a muted action steps back, so it is as plain as one without an intent. */
const hasMainIntent = ({ intent, group }: IReqorePanelAction): boolean =>
  (!!intent && intent !== 'muted') || !!group?.some(hasMainIntent);

/**
 * The role of each action of a bar. The main action is one with an `intent` other than danger or
 * muted; at the foot, where none has one, the last on the right that is not destructive.
 */
export const getPanelActionRoles = (
  actions: (IReqorePanelAction | IReqorePanelBottomAction)[],
  bar: 'title' | 'foot'
): TPanelActionRole[] => {
  const roles = actions.map((action): TPanelActionRole => {
    if (isDestructive(action)) {
      return 'destructive';
    }

    return hasMainIntent(action) ? 'main' : 'plain';
  });

  if (bar === 'foot' && !roles.includes('main')) {
    const last = actions.reduce(
      (found, action, index) =>
        (action as IReqorePanelBottomAction).position === 'right' && roles[index] === 'plain'
          ? index
          : found,
      -1
    );

    if (last !== -1) {
      roles[last] = 'main';
    }
  }

  return roles;
};

const STACK_PLACE: Record<TPanelActionRole, number> = { main: 0, plain: 1, destructive: 2 };

/** The order the "⋯" lists what is in it, by index: the main action first, a destructive one last, each as the page. */
const inMenuOrder = (actions: IMeasuredPanelAction[], folded: number[]): number[] =>
  [...folded].sort((a, b) => STACK_PLACE[actions[a].role] - STACK_PLACE[actions[b].role] || a - b);

/**
 * The order a stack draws a foot's actions in, by index: the main action on top, as on a phone's sheet, the plain ones
 * under it, the page's last first, and a destructive one at the bottom, where the first button under a text is never
 * the one that deletes.
 */
export const getStackOrder = (roles: TPanelActionRole[]): number[] =>
  roles
    .map((_role, index) => index)
    .sort((a, b) => STACK_PLACE[roles[a]] - STACK_PLACE[roles[b]] || b - a);

/** What a bar's actions have given up so far, each by index. */
interface IGivenUp {
  icons: number[];
  bare: number[];
  folded: number[];
}

/** The width the bar's controls take on one line, with the gaps between them. */
const lineWidth = (
  { actions, gap, menu }: IActionBar,
  { icons, bare, folded }: Omit<IPanelActionWords, 'stacked'>
): number => {
  const widths = actions.flatMap(({ words, icon = words, bare: word = words }, index) => {
    if (folded.includes(index)) {
      return [];
    }

    return [icons.includes(index) ? icon : bare.includes(index) ? word : words];
  });

  if (folded.length) {
    widths.push(menu);
  }

  return widths.reduce((total, width) => total + width, 0) + gap * Math.max(0, widths.length - 1);
};

/** The indexes of the actions of a role that have what a step takes, the last first. */
const lastFirst = (
  { actions }: IActionBar,
  role: TPanelActionRole,
  has: (action: IMeasuredPanelAction) => boolean
): number[] =>
  actions.flatMap((action, index) => (action.role === role && has(action) ? [index] : [])).reverse();

const mayFold = ({ folds }: IMeasuredPanelAction): boolean => !!folds;
const hasIconForm = ({ icon }: IMeasuredPanelAction): boolean => icon !== undefined;
const hasBareForm = ({ bare }: IMeasuredPanelAction): boolean => bare !== undefined;

/** Moves actions one at a time, in the order given, until the bar has the room it is asked for. */
const giveUp = (from: number[], into: number[], hasRoom: () => boolean) => {
  for (const index of from) {
    if (hasRoom()) {
      return;
    }

    into.push(index);
  }
};

/**
 * The answer. A menu that would hold one plain action no wider than the menu's own button (`drawnAs`) saves nothing:
 * the action is drawn itself.
 */
const answer = (
  { actions, menu }: IActionBar,
  { icons, bare, folded }: IGivenUp,
  drawnAs: (action: IMeasuredPanelAction) => number
): IPanelActionWords => {
  const [only] = folded;
  const savesNothing =
    folded.length === 1 &&
    actions[only].role === 'plain' &&
    drawnAs(actions[only]) <= menu + FIT_SLACK_PX;
  const inMenu = savesNothing ? [] : folded;
  const inOrder = (list: number[]) =>
    list.filter((index) => !inMenu.includes(index)).sort((a, b) => a - b);

  return {
    stacked: false,
    icons: inOrder(icons),
    bare: inOrder(bare).filter((index) => !icons.includes(index)),
    folded: inMenuOrder(actions, inMenu),
  };
};

/**
 * A panel's foot: its words on one line where they fit; up to three actions stacked where they do not; with more, the
 * plain ones in the "⋯" (one that may not fold there gives up its words instead). Where the row still has no room, a
 * destructive action goes into the menu, its words with it, and the main action is the last to leave the row: it gives
 * up its icon, then its words, and then goes into the menu too, rather than past the bar's edge.
 */
export const fitFootActions = (bar: IActionBar): IPanelActionWords => {
  const given: IGivenUp = { icons: [], bare: [], folded: [] };
  const fits = () => lineWidth(bar, given) <= bar.room + FIT_SLACK_PX;
  const { icons, bare, folded } = given;

  if (!fits()) {
    if (bar.actions.length <= STACKED_ACTIONS_MAX) {
      return { stacked: true, icons: [], bare: [], folded: [] };
    }

    folded.push(...lastFirst(bar, 'plain', mayFold));
    giveUp(
      lastFirst(bar, 'plain', (action) => hasIconForm(action) && !mayFold(action)),
      icons,
      fits
    );
    giveUp(lastFirst(bar, 'destructive', mayFold), folded, fits);
    giveUp(lastFirst(bar, 'main', hasBareForm), bare, fits);
    giveUp(lastFirst(bar, 'main', hasIconForm), icons, fits);
    giveUp(lastFirst(bar, 'main', mayFold), folded, fits);
  }

  return answer(bar, given, ({ words }) => words);
};

/**
 * A title bar, where the title comes first: plain actions lose their words, the last first, before the title is cut or
 * wraps. Only where the title would be left less than it can be read at (`TITLE_LEAST_WIDTH`) do they go into the
 * "⋯", the last first; after them a destructive action, its words with it; and the main action, the last to leave the
 * row, gives up its icon, then its words, and goes into the menu only where the title would have next to nothing
 * (`TITLE_LAST_WIDTH`). A destructive action never loses its words. The title's badges stay beside it where the plain
 * actions' words are what is in their way; where even their icons are, the badges go under it and take nothing from
 * the actions.
 *
 * `mayFoldAll`: whether a destructive and the main action may go into the menu. Not where the actions have a line
 * under the title to go to first.
 */
export const fitTitleActions = (bar: ITitleActionBar, mayFoldAll = true): IPanelActionWords => {
  const given: IGivenUp = { icons: [], bare: [], folded: [] };
  const { icons, bare, folded } = given;
  const leaves = (title: number) => () =>
    lineWidth(bar, given) + (title ? title + (bar.titleGap ?? bar.gap) : 0) <=
    bar.room + FIT_SLACK_PX;
  const drawnAs = ({ icon, words }: IMeasuredPanelAction) => icon ?? words;
  const least = leaves(Math.min(bar.title, TITLE_LEAST_WIDTH));
  const plainWords = lastFirst(bar, 'plain', hasIconForm);

  if (bar.title && bar.badges) {
    const withBadges = leaves(bar.title + bar.badges);

    giveUp(plainWords, icons, withBadges);

    if (withBadges()) {
      return answer(bar, given, drawnAs);
    }

    icons.length = 0;
  }

  giveUp(plainWords, icons, leaves(bar.title));
  giveUp(lastFirst(bar, 'plain', mayFold), folded, least);

  if (mayFoldAll) {
    giveUp(lastFirst(bar, 'destructive', mayFold), folded, least);
  }

  giveUp(lastFirst(bar, 'main', hasBareForm), bare, least);
  giveUp(lastFirst(bar, 'main', hasIconForm), icons, least);

  if (mayFoldAll) {
    giveUp(
      lastFirst(bar, 'main', mayFold),
      folded,
      leaves(Math.min(bar.title, TITLE_LAST_WIDTH))
    );
  }

  return answer(bar, given, drawnAs);
};

/**
 * A title bar whose actions may go to the line under its title. Beside it they give way as `fitTitleActions` says; where
 * that still does not leave the title its whole line and the title gains something from them going (`staysBeside`, asked
 * with the width they would take there, says no), the row they stand on is the line under it, and only that line's
 * width takes their words. Beside the title a search is as wide as it is drawn, for that is what the line breaks on;
 * on the line under it, it narrows before a word goes. It is not hidden in the menu to save a line.
 */
export const fitWrappingTitleActions = (
  bar: ITitleActionBar,
  staysBeside: (actionsWidth: number, words: IPanelActionWords) => boolean
): IPanelActionWords => {
  const besideBar = {
    ...bar,
    actions: bar.actions.map((action) =>
      action.whole === undefined ? action : { ...action, words: action.whole, folds: false }
    ),
  };
  const beside = bar.title ? fitTitleActions(besideBar, false) : fitTitleActions(bar);
  const width = lineWidth(besideBar, beside);

  if (
    !bar.title ||
    Math.max(width, bar.share ?? 0) + bar.title + (bar.titleGap ?? bar.gap) <=
      bar.room + FIT_SLACK_PX ||
    staysBeside(width, beside)
  ) {
    return beside;
  }

  return fitTitleActions({ ...bar, title: 0 });
};
