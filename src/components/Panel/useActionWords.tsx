import { isEqual, size as sizeOf } from 'lodash';
import {
  ReactElement,
  ReactNode,
  RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { IReqorePanelAction, IReqorePanelBottomAction } from '.';
import { getLayoutScale } from '../../helpers/layout';
import styled from '../../helpers/styled';
import ReqoreButton, { IReqoreButtonProps } from '../Button';
import ReqoreControlGroup, { IReqoreControlGroupProps } from '../ControlGroup';
import { getPanelActionRoles, IActionBar, IMeasuredPanelAction, IPanelActionWords } from './actionWords';

/**
 * The buttons of a bar laid out once each at their own width, out of sight and taking no room. Drawn only for the
 * layout pass that reads them, so the page never holds an action twice.
 */
const StyledActionWordsProbe = styled.div`
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;

  > .reqore-control-group {
    width: max-content;
    max-width: none;
  }
`;

const ALL_WORDS: IPanelActionWords = { stacked: false, icons: [], bare: [], folded: [] };

const isWord = (value: unknown): boolean => value !== undefined && value !== null && value !== '';

/**
 * Whether a bar may draw the action as its icon alone: it has an icon and words, no menu, and may give them up. With
 * `responsive: false` it may not, nor may any child of a group that says so.
 */
export const mayLoseWords = (action: IReqorePanelAction): boolean => {
  if (action.as || action.show === false || action.responsive === false) {
    return false;
  }

  if (sizeOf(action.group)) {
    return action.group!.some(mayLoseWords);
  }

  return (
    !!action.icon &&
    isWord(action.label) &&
    !action.iconOnly &&
    !sizeOf(action.actions)
  );
};

/** The action as its icon alone, its words its tooltip and accessible name; a group, each child that may be. */
export const asIconAlone = <T extends IReqorePanelAction>(action: T): T => {
  if (!mayLoseWords(action)) {
    return action;
  }

  return sizeOf(action.group)
    ? { ...action, group: action.group!.map(asIconAlone) }
    : { ...action, iconOnly: true };
};

/** The action with its words and without its icon; a group, each child that may be drawn so. */
export const asWordsAlone = <T extends IReqorePanelAction>(action: T): T => {
  if (!mayLoseWords(action)) {
    return action;
  }

  return sizeOf(action.group)
    ? { ...action, group: action.group!.map(asWordsAlone) }
    : { ...action, icon: undefined };
};

/** The action at its own width, whatever its bar makes of it. */
const probeAction = (action: IReqorePanelAction): IReqorePanelAction => ({
  ...action,
  id: undefined,
  fluid: false,
  fixed: true,
});

/** The plain values of `value`, two levels deep: an element or a function in it says nothing of a width here. */
const plainValues = (value: unknown, depth = 2): unknown => {
  if (Array.isArray(value)) {
    return depth ? value.map((item) => plainValues(item, depth - 1)) : value.length;
  }

  if (value !== null && typeof value === 'object') {
    return depth
      ? Object.entries(value).map(([name, item]) => [name, plainValues(item, depth - 1)])
      : undefined;
  }

  return typeof value === 'function' ? undefined : value;
};

/** What an action's width depends on, as one comparable value: a host hands a new list at every render. */
const widthSignature = (action: IReqorePanelAction): string =>
  JSON.stringify([
    action.label,
    action.icon,
    action.rightIcon,
    plainValues(action.badge),
    action.size,
    action.compact,
    action.flat,
    action.iconOnly,
    action.responsive,
    action.intent,
    action.destructive,
    plainValues(action.labelEffect, 1),
    plainValues(action.effect, 1),
    (action as IReqorePanelBottomAction).position,
    sizeOf(action.actions),
    action.group?.map(widthSignature),
    // a control the caller draws: the plain values it is given
    action.as ? plainValues(action.props, 1) : undefined,
  ]);

interface IMeasured {
  key: string;
  /** Nothing had a size (no layout, or a bar not shown): measured again once the bar has a width. */
  hidden: boolean;
  /** By action; undefined for a control the caller draws, which is read where it stands. */
  words: (number | undefined)[];
  icons: (number | undefined)[];
  bare: (number | undefined)[];
  menu: number;
  gap: number;
}

/** The widths of a control the caller draws. */
export interface IOwnActionWidth {
  words: number;
  whole?: number;
}

export interface IUseActionWordsOptions<T extends IReqorePanelAction> {
  place: 'title' | 'foot';
  /** The bar's shown actions, in the order it draws them. */
  actions: T[];
  /** Whether the action may go into the bar's "⋯". */
  folds: (action: T) => boolean;
  enabled: boolean;
  barRef: RefObject<HTMLElement | null>;
  /** The props of the bar's groups that decide how wide a button in them is. */
  groupProps: Partial<IReqoreControlGroupProps>;
  menuProps?: IReqoreButtonProps;
  render: (action: IReqorePanelAction, index: number) => ReactNode;
  /** The least width of a control the caller draws, and the one it is drawn at, in the bar's own px. */
  measureOwn: (element: HTMLElement, scale: number) => IOwnActionWidth;
  /** The elements of the bar's actions as it draws them, the "⋯" left out. */
  drawn: (bar: HTMLElement) => HTMLElement[];
  /** The decision, from the widths alone. Undefined where the bar cannot be measured now. */
  decide: (
    bar: HTMLElement,
    row: Omit<IActionBar, 'room'>,
    scale: number
  ) => IPanelActionWords | undefined;
  /** What `decide` reads besides the widths of the bar and its actions: decided again when it changes. */
  dependsOn: readonly unknown[];
}

export interface IUseActionWords<T> {
  words: IPanelActionWords;
  /** Whether `words` is measured: otherwise the bar's groups fold as they do on their own. */
  measured: boolean;
  /** The actions drawn as their icon alone. */
  icons: ReadonlySet<T>;
  /** The action as the bar draws it. */
  asDrawn: (action: T) => T;
  /** Drawn in the bar, for the one layout pass that measures it. */
  probe: ReactElement | null;
}

/**
 * Which of a bar's actions keep their words (`actionWords`). Each action is laid out once with its words, once as
 * its icon and once without it, the widths are kept, and every later answer is worked out from them and the bar's own
 * width. Measured again when what an action says changes or a font arrives, before anything is painted; decided again
 * in the frame after the bar is resized.
 */
export const useActionWords = <T extends IReqorePanelAction>({
  place,
  actions,
  folds,
  enabled,
  barRef,
  groupProps,
  menuProps,
  render,
  measureOwn,
  drawn,
  decide,
  dependsOn,
}: IUseActionWordsOptions<T>): IUseActionWords<T> => {
  const probeRef = useRef<HTMLDivElement>(null);
  const [fontsLoaded, setFontsLoaded] = useState(0);
  const [measured, setMeasured] = useState<IMeasured | undefined>(undefined);
  const [answer, setAnswer] = useState<{ count: number; words: IPanelActionWords } | undefined>(undefined);
  /** The widest each control the caller draws has been seen at, for as long as the bar holds the same actions. */
  const own = useRef<{ key: string; widths: IOwnActionWidth[] }>({ key: '', widths: [] });

  const key = enabled
    ? [fontsLoaded, groupProps.size, groupProps.gapSize, ...actions.map(widthSignature)].join('\u0000')
    : '';
  const needsProbe = enabled && measured?.key !== key;

  useEffect(() => {
    const fonts = typeof document === 'undefined' ? undefined : document.fonts;

    if (!enabled || !fonts?.addEventListener) {
      return undefined;
    }

    const measureAgain = () => setFontsLoaded((count) => count + 1);

    fonts.addEventListener('loadingdone', measureAgain);

    return () => fonts.removeEventListener('loadingdone', measureAgain);
  }, [enabled]);

  useLayoutEffect(() => {
    const probe = probeRef.current;
    const group = probe?.firstElementChild as HTMLElement | null | undefined;

    if (!needsProbe || !probe || !group) {
      return;
    }

    const scale = getLayoutScale(group);
    const widths = (Array.from(group.children) as HTMLElement[]).map(
      (element) => element.getBoundingClientRect().width / scale
    );
    const words: (number | undefined)[] = [];
    const icons: (number | undefined)[] = [];
    const bare: (number | undefined)[] = [];
    let next = 0;

    // in the order the probe draws them: each action's words, then its icon and its words without it, where it has those forms
    actions.forEach((action) => {
      words.push(action.as ? undefined : widths[next++]);
      icons.push(mayLoseWords(action) ? widths[next++] : undefined);
      bare.push(mayLoseWords(action) ? widths[next++] : undefined);
    });

    const menu = widths[next++];

    setMeasured({
      key,
      // a control that draws no element, or more than one, leaves the widths unassigned: not measurable
      hidden: next !== widths.length || !menu,
      words,
      icons,
      bare,
      menu: menu || 0,
      gap: parseFloat(getComputedStyle(group).columnGap) || 0,
    });
  });

  const ready = enabled && measured?.key === key ? measured : undefined;
  // the answer for the actions as they were is kept while they are measured again, unless their number changed
  const isMeasured = enabled && !measured?.hidden && answer?.count === actions.length;
  const words = isMeasured ? answer!.words : ALL_WORDS;

  useLayoutEffect(() => {
    const bar = barRef.current;

    if (!ready || !bar) {
      return undefined;
    }

    const roles = getPanelActionRoles(actions, place);
    let frame = 0;
    let hadNoWidth = !bar.clientWidth;

    const check = () => {
      frame = 0;

      if (!bar.clientWidth) {
        hadNoWidth = true;
        return;
      }

      if (ready.hidden) {
        // the bar has a width now and had none when it was measured
        if (hadNoWidth) {
          setMeasured(undefined);
        }
        return;
      }

      const scale = getLayoutScale(bar);

      if (own.current.key !== key) {
        own.current = { key, widths: [] };
      }

      if (actions.some((action) => action.as)) {
        const elements = drawn(bar);
        const everyActionIsOnTheRow = elements.length === actions.length;

        // only where every action is on the row, so each element is the action at its place
        if (everyActionIsOnTheRow) {
          actions.forEach((action, index) => {
            if (action.as) {
              const seen = own.current.widths[index];
              const { words: least, whole = 0 } = measureOwn(elements[index], scale);

              own.current.widths[index] = {
                words: Math.max(seen?.words ?? 0, least),
                whole: Math.max(seen?.whole ?? 0, whole) || undefined,
              };
            }
          });
        } else if (
          words !== ALL_WORDS &&
          actions.some((action, index) => action.as && own.current.widths[index] === undefined)
        ) {
          // one not seen yet is in the menu or the stack: back on the row for the pass that reads it
          setAnswer({ count: actions.length, words: ALL_WORDS });
          return;
        }
      }

      const decided = decide(
        bar,
        {
          actions: actions.map(
            (action, index): IMeasuredPanelAction => ({
              role: roles[index],
              words: ready.words[index] ?? own.current.widths[index]?.words ?? 0,
              whole: own.current.widths[index]?.whole,
              icon: ready.icons[index],
              bare: ready.bare[index],
              folds: folds(action),
            })
          ),
          gap: ready.gap,
          menu: ready.menu,
        },
        scale
      );

      if (decided) {
        const next = { count: actions.length, words: decided };

        setAnswer((current) => (isEqual(current, next) ? current : next));
      }
    };

    check();

    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            // the next frame: a change made in the observer's callback is a ResizeObserver loop
            if (!frame) {
              frame = requestAnimationFrame(check);
            }
          });

    observer?.observe(bar);

    return () => {
      observer?.disconnect();

      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
    // `key` is what the actions say; `ready` follows it
  }, [ready, place, words, ...dependsOn]);

  const barNow = barRef.current;
  /** Read while the row still draws it: an action that goes into the "⋯" leaves the row, and the focus went with it. */
  const actionHadFocus =
    enabled &&
    !!barNow?.contains(document.activeElement) &&
    drawn(barNow).some((element) => element.contains(document.activeElement));

  useLayoutEffect(() => {
    if (actionHadFocus && words.folded.length && !barNow?.contains(document.activeElement)) {
      barNow?.querySelector<HTMLElement>('.reqore-control-group-overflow')?.focus();
    }
  }, [words]);

  const icons = useMemo(
    () => new Set(words.icons.map((index) => actions[index])),
    [words, actions]
  );

  const asDrawn = (action: T): T => {
    if (icons.has(action)) {
      return asIconAlone(action);
    }

    return words.bare.includes(actions.indexOf(action)) ? asWordsAlone(action) : action;
  };

  return {
    words,
    measured: isMeasured,
    icons,
    asDrawn,
    probe: needsProbe ? (
      <StyledActionWordsProbe aria-hidden ref={probeRef} className='reqore-panel-actions-probe'>
        <ReqoreControlGroup {...groupProps}>
          {actions.flatMap((action, index) => [
            action.as ? null : render(probeAction(action), index * 3),
            ...(mayLoseWords(action)
              ? [asIconAlone(action), asWordsAlone(action)].map((form, place) =>
                  render(probeAction(form), index * 3 + place + 1)
                )
              : []),
          ])}
          <ReqoreButton key='menu' fixed icon='MenuLine' {...menuProps} />
        </ReqoreControlGroup>
      </StyledActionWordsProbe>
    ) : null,
  };
};
