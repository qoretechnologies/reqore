// Copyright 2026 Qore Technologies, s.r.o.
// the library first: a component module on its own meets its imports half made
import '../src';
import {
  fitFootActions,
  fitTitleActions,
  fitWrappingTitleActions,
  getPanelActionRoles,
  getStackOrder,
  IMeasuredPanelAction,
} from '../src/components/Panel/actionWords';

const plain = (words = 100): IMeasuredPanelAction => ({ role: 'plain', words, icon: 30, folds: true });
const main = (words = 100): IMeasuredPanelAction => ({ role: 'main', words, icon: 30 });
const destructive = (words = 100): IMeasuredPanelAction => ({ role: 'destructive', words, icon: 30 });
const bar = { gap: 10, menu: 30 };
const allWords = { stacked: false, icons: [], bare: [], folded: [] };

describe('the role of a panel action', () => {
  test('danger and destructive come before any other intent', () => {
    expect(
      getPanelActionRoles(
        [{ intent: 'danger' }, { destructive: true, intent: 'info' }, { intent: 'info' }, {}],
        'title'
      )
    ).toEqual(['destructive', 'destructive', 'main', 'plain']);
  });

  test('a muted action is a plain one', () => {
    expect(getPanelActionRoles([{ intent: 'muted' }, { intent: 'info' }], 'title')).toEqual([
      'plain',
      'main',
    ]);
  });

  test('a foot with no intent has its last right action as the main one, never a destructive one', () => {
    const right = { position: 'right' as const };

    expect(getPanelActionRoles([{}, right, right, { ...right, intent: 'danger' }], 'foot')).toEqual([
      'plain',
      'plain',
      'main',
      'destructive',
    ]);
    expect(getPanelActionRoles([{}, {}], 'foot')).toEqual(['plain', 'plain']);
    expect(getPanelActionRoles([{}, {}], 'title')).toEqual(['plain', 'plain']);
  });
});

describe('the actions at a foot', () => {
  test('keep their words where they fit, to the pixel', () => {
    expect(fitFootActions({ ...bar, actions: [plain(), main()], room: 210 })).toEqual(allWords);
    expect(fitFootActions({ ...bar, actions: [plain(), main()], room: 209 }).stacked).toBe(true);
  });

  test('up to three stack with their words, four do not', () => {
    const three = [plain(), destructive(), main()];

    expect(fitFootActions({ ...bar, actions: three, room: 200 })).toEqual({
      stacked: true,
      icons: [],
      bare: [],
      folded: [],
    });
    expect(fitFootActions({ ...bar, actions: [plain(), ...three], room: 250 })).toEqual({
      stacked: false,
      icons: [],
      bare: [],
      folded: [0, 1],
    });
  });

  test('the main action loses its words after the plain ones are in the menu, the destructive one never', () => {
    const actions = [plain(), plain(), destructive(), main()];

    expect(fitFootActions({ ...bar, actions, room: 249 })).toEqual({
      stacked: false,
      icons: [3],
      bare: [],
      folded: [0, 1],
    });
    expect(fitFootActions({ ...bar, actions, room: 20 }).icons).toEqual([3]);
  });

  test('an action that keeps its words and its place gives up neither', () => {
    const kept: IMeasuredPanelAction = { role: 'plain', words: 100 };

    expect(fitFootActions({ ...bar, actions: [kept, kept, kept, kept], room: 100 })).toEqual(allWords);
  });
});

describe('the actions beside a title', () => {
  const actions = [plain(), plain(), main()];

  test('plain actions lose their words, the last first, before the title is cut', () => {
    const title = 150;

    expect(fitTitleActions({ ...bar, actions, title, room: 480 })).toEqual(allWords);
    expect(fitTitleActions({ ...bar, actions, title, room: 479 }).icons).toEqual([1]);
    expect(fitTitleActions({ ...bar, actions, title, room: 409 }).icons).toEqual([0, 1]);
  });

  test('a long title takes the words but not the actions while it can be read', () => {
    expect(fitTitleActions({ ...bar, actions, title: 2000, room: 390 })).toEqual({
      stacked: false,
      icons: [0, 1],
      bare: [],
      folded: [],
    });
  });

  test('the main action keeps its words while the title has its least width', () => {
    // both plain ones in the menu: 200 + 10 + 100 + 10 + 30
    expect(fitTitleActions({ ...bar, actions, title: 2000, room: 350 })).toEqual({
      stacked: false,
      icons: [],
      bare: [],
      folded: [0, 1],
    });
    expect(fitTitleActions({ ...bar, actions, title: 2000, room: 349 })).toEqual({
      stacked: false,
      icons: [2],
      bare: [],
      folded: [0, 1],
    });
  });

  test('a destructive action keeps its words however little room there is', () => {
    expect(fitTitleActions({ ...bar, actions: [destructive()], title: 300, room: 50 })).toEqual(
      allWords
    );
  });

  test('plain actions lose their words before the badges go under the title', () => {
    // 150 + 60 + 10 + 30 + 10 + 30 + 10 + 100
    expect(fitTitleActions({ ...bar, actions, title: 150, badges: 60, room: 400 })).toEqual({
      ...allWords,
      icons: [0, 1],
    });
  });

  test('badges that would go under the title anyway take no words', () => {
    expect(fitTitleActions({ ...bar, actions, title: 150, badges: 400, room: 480 })).toEqual(allWords);
  });

  test('one action no wider than the menu is drawn, not put in a menu', () => {
    expect(fitTitleActions({ ...bar, actions: [plain()], title: 2000, room: 150 })).toEqual({
      ...allWords,
      icons: [0],
    });
    expect(
      fitTitleActions({ ...bar, menu: 20, actions: [plain()], title: 2000, room: 150 })
    ).toEqual({ ...allWords, folded: [0] });
  });

  describe('leave a row with no room in this order: plain, destructive, main', () => {
    const run: IMeasuredPanelAction = { role: 'main', words: 100, bare: 80, icon: 30, folds: true };
    const erase: IMeasuredPanelAction = { ...destructive(), folds: true };
    const row = { ...bar, actions: [run, erase, plain(), plain()] };
    const at = (room: number) => fitTitleActions({ ...row, title: 0, room });

    test('the destructive one goes into the menu, set last there, while the main one keeps its icon and words', () => {
      // 100 + 10 + 100 + 10 + 30: the plain ones are in the menu, and the destructive one still fits
      expect(at(250)).toEqual({ ...allWords, folded: [2, 3] });
      expect(at(249)).toEqual({ ...allWords, folded: [2, 3, 1] });
      expect(at(140)).toEqual({ ...allWords, folded: [2, 3, 1] });
    });

    test('then the main one gives up its icon, then its words, and only then goes into the menu, first there', () => {
      expect(at(139)).toEqual({ ...allWords, bare: [0], folded: [2, 3, 1] });
      expect(at(120)).toEqual({ ...allWords, bare: [0], folded: [2, 3, 1] });
      expect(at(119)).toEqual({ ...allWords, icons: [0], folded: [2, 3, 1] });
      expect(at(70)).toEqual({ ...allWords, icons: [0], folded: [2, 3, 1] });
      expect(at(69)).toEqual({ ...allWords, folded: [0, 2, 3, 1] });
    });

    test('at the foot too', () => {
      const foot = (room: number) => fitFootActions({ ...row, room });

      expect(foot(249)).toEqual({ ...allWords, folded: [2, 3, 1] });
      expect(foot(139)).toEqual({ ...allWords, bare: [0], folded: [2, 3, 1] });
      expect(foot(119)).toEqual({ ...allWords, icons: [0], folded: [2, 3, 1] });
      expect(foot(69)).toEqual({ ...allWords, folded: [0, 2, 3, 1] });
    });

    test('beside a title that has a line under it to give them, neither goes into the menu for it', () => {
      expect(fitTitleActions({ ...row, title: 180, room: 300 }, false).folded).toEqual([2, 3]);
    });
  });

  test('a bar with no title gives its actions the whole line', () => {
    expect(fitTitleActions({ ...bar, actions, title: 0, room: 320 })).toEqual(allWords);
  });
});

describe('the actions of a title they may go under', () => {
  const never = () => false;

  test('lose their words beside it while that keeps the title whole', () => {
    expect(
      fitWrappingTitleActions({ ...bar, actions: [plain(), main()], title: 150, room: 300 }, never)
    ).toEqual({ ...allWords, icons: [0] });
  });

  test('have them back on the line under it, where that line has room', () => {
    expect(
      fitWrappingTitleActions({ ...bar, actions: [plain(), main()], title: 280, room: 300 }, never)
    ).toEqual(allWords);
    expect(
      fitWrappingTitleActions({ ...bar, actions: [plain(), main()], title: 280, room: 150 }, never)
    ).toEqual({ ...allWords, icons: [0] });
  });

  test('a search is as wide as it is drawn beside the title, and narrows on the line under it', () => {
    const search: IMeasuredPanelAction = { role: 'plain', words: 160, whole: 230, folds: true };
    const actions = [plain(), search];

    // beside it the line would break on the search's 230, whatever the words do; under it 100 + 10 + 160 fit
    expect(fitWrappingTitleActions({ ...bar, actions, title: 50, room: 310 }, never)).toEqual(allWords);
    expect(fitWrappingTitleActions({ ...bar, actions, title: 30, room: 310 }, never)).toEqual({
      ...allWords,
      icons: [0],
    });
  });

  test('stay beside a title that would gain nothing from them going', () => {
    expect(
      fitWrappingTitleActions(
        { ...bar, actions: [plain(), main()], title: 500, room: 400 },
        (width) => width === 140
      )
    ).toEqual({ ...allWords, icons: [0] });
  });

  test('go under where their share of the bar leaves the title too little, though they are narrow', () => {
    expect(
      fitWrappingTitleActions(
        { ...bar, actions: [plain(), plain()], title: 60, room: 200, share: 150 },
        never
      )
    ).toEqual({ ...allWords, icons: [1] });
  });
});

describe('a group and an action that may not fold', () => {
  test('a group takes the role of what it holds', () => {
    expect(
      getPanelActionRoles([{ group: [{}, { intent: 'danger' }] }, { group: [{ intent: 'info' }] }], 'title')
    ).toEqual(['destructive', 'main']);
  });

  test('at a foot of four, one that may not fold gives up its words before the main one', () => {
    const kept: IMeasuredPanelAction = { role: 'plain', words: 100, icon: 30 };

    expect(
      fitFootActions({ ...bar, actions: [kept, kept, kept, main()], room: 300 })
    ).toEqual({ ...allWords, icons: [1, 2] });
  });
});

test('a stack has the main action on top, the plain ones under it and a destructive one last', () => {
  expect(getStackOrder(['plain', 'main', 'destructive'])).toEqual([1, 0, 2]);
  expect(getStackOrder(['destructive', 'plain', 'main'])).toEqual([2, 1, 0]);
  // with neither, the page's last first
  expect(getStackOrder(['plain', 'plain'])).toEqual([1, 0]);
});
