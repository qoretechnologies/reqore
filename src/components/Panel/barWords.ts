// Copyright 2026 Qore Technologies, s.r.o.
import { size } from 'lodash';
import { TSizes } from '../../constants/sizes';
import { isActionShown } from '../../helpers/utils';
import { isDestructiveRowAction, ReqoreRowActionsMenu } from '../RowActionsMenu';
import type { IReqorePanelAction, IReqorePanelBottomAction } from '.';

const hasWords = ({ label }: IReqorePanelAction): boolean =>
  label !== undefined && label !== null && label !== '';

/**
 * Whether a narrow bar decides about this action's words: a button with an icon to fall back on and nothing said
 * about it. An action that says `responsive` or `iconOnly`, a menu, a group and a control the caller draws keep
 * what they say.
 */
export const mayDropWords = (action: IReqorePanelAction): boolean =>
  isActionShown(action) &&
  hasWords(action) &&
  !!action.icon &&
  !action.iconOnly &&
  action.responsive === undefined &&
  !action.as &&
  !size(action.group) &&
  !size(action.actions);

/**
 * The action a bar is there for: the last one with an intent of its own that destroys nothing (a white or blue
 * Save), else the last one with words, as a bar ends with its main action (the Delete of a dialog that asks).
 */
export const getMainAction = <T extends IReqorePanelAction>(actions: T[]): T | undefined => {
  const named = actions.filter(
    (action) => isActionShown(action) && !action.as && (hasWords(action) || !!size(action.group))
  );
  const emphasized = named.filter(
    (action) => !!action.intent && action.intent !== 'muted' && !isDestructiveRowAction(action)
  );

  return emphasized[emphasized.length - 1] ?? named[named.length - 1];
};

/**
 * The actions of a narrow bar in the order they give up their words, one at a time and only as far as the bar
 * lacks the room: the first in the bar first, the main action last. Empty when no action may drop its words, so
 * such a bar is not measured for it.
 */
export const getWordsFoldOrder = (
  actions: IReqorePanelBottomAction[],
  canStack: boolean
): IReqorePanelBottomAction[] => {
  const dropping = actions.filter(mayDropWords);
  const main = getMainAction(actions);
  const order = dropping.filter((action) => action !== main);

  // a bar that stacks gives the main action a line of its own, words and all
  return !canStack && main && dropping.includes(main) ? [...order, main] : order;
};

/**
 * The actions of a narrow bar with the words of `folded` given up: each of those is drawn as its icon, and a
 * destructive one goes into a "⋯" with its words, as an icon alone does not say what it throws away. An action
 * the bar does not decide about (`mayDropWords`) is handed back as it is.
 */
export const arrangeBarWords = (
  actions: IReqorePanelBottomAction[],
  folded: IReqorePanelBottomAction[],
  menuSize?: TSizes
): IReqorePanelBottomAction[] => {
  const inMenu = actions.filter(
    (action) => folded.includes(action) && isDestructiveRowAction(action)
  );

  return actions.flatMap((action): IReqorePanelBottomAction[] => {
    if (!mayDropWords(action)) {
      return [action];
    }

    if (!inMenu.includes(action)) {
      return [{ ...action, responsive: false, iconOnly: folded.includes(action) }];
    }

    // one menu, where the first of them stood
    return action === inMenu[0]
      ? [
          {
            as: ReqoreRowActionsMenu,
            props: { actions: inMenu, size: menuSize },
            position: action.position,
            responsive: false,
          },
        ]
      : [];
  });
};
