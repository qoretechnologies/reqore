// Copyright 2026 Qore Technologies, s.r.o.
// the library first: a component module on its own meets its imports half made
import '../src';
import type { IReqorePanelBottomAction } from '../src/components/Panel';
import {
  arrangeBarWords,
  getMainAction,
  getWordsFoldOrder,
  mayDropWords,
} from '../src/components/Panel/barWords';
import { ReqoreRowActionsMenu } from '../src/components/RowActionsMenu';

const discard: IReqorePanelBottomAction = {
  label: 'Discard',
  icon: 'DeleteBinLine',
  intent: 'danger',
  position: 'left',
};
const remove: IReqorePanelBottomAction = {
  label: 'Remove',
  icon: 'CloseLine',
  destructive: true,
  position: 'left',
};
const check: IReqorePanelBottomAction = { label: 'Check', icon: 'SearchLine', position: 'right' };
const save: IReqorePanelBottomAction = {
  label: 'Save',
  icon: 'SaveLine',
  intent: 'info',
  position: 'right',
};

describe('which actions of a narrow bar may drop their words', () => {
  test('a button with an icon and nothing said about it', () => {
    expect(mayDropWords(save)).toBe(true);
    expect(mayDropWords({ ...save, icon: undefined })).toBe(false);
    expect(mayDropWords({ ...save, label: undefined })).toBe(false);
  });

  test('never one that says what it wants, or is no plain button', () => {
    expect(mayDropWords({ ...save, responsive: false })).toBe(false);
    expect(mayDropWords({ ...save, responsive: true })).toBe(false);
    expect(mayDropWords({ ...save, iconOnly: true })).toBe(false);
    expect(mayDropWords({ ...save, show: false })).toBe(false);
    expect(mayDropWords({ ...save, as: () => null })).toBe(false);
    expect(mayDropWords({ ...save, actions: [{ label: 'A' }] })).toBe(false);
    expect(mayDropWords({ ...save, group: [check] })).toBe(false);
  });
});

describe('the main action of a bar', () => {
  test('is the last one with an intent that destroys nothing, wherever it stands', () => {
    expect(getMainAction([discard, check, save])).toBe(save);
    expect(getMainAction([save, check, discard])).toBe(save);
  });

  test('is the last one with words where none has such an intent, a Delete too', () => {
    expect(getMainAction([check, discard])).toBe(discard);
    expect(getMainAction([discard, { ...check, show: false }])).toBe(discard);
    expect(getMainAction([check, { as: () => null, position: 'right' }])).toBe(check);
  });
});

describe('the order in which words are given up', () => {
  test('the first in the bar first, the main one never where the bar can stack', () => {
    expect(getWordsFoldOrder([discard, check, save], true)).toEqual([discard, check]);
  });

  test('the main one last where it cannot', () => {
    expect(getWordsFoldOrder([discard, remove, check, save], false)).toEqual([
      discard,
      remove,
      check,
      save,
    ]);
  });

  test('nothing where every action says what it wants', () => {
    expect(getWordsFoldOrder([{ ...save, responsive: false }], false)).toEqual([]);
  });
});

describe('a bar with words given up', () => {
  test('keeps every word while none is', () => {
    const drawn = arrangeBarWords([discard, save], []);

    expect(drawn.map(({ label, iconOnly, responsive }) => [label, iconOnly, responsive])).toEqual([
      ['Discard', false, false],
      ['Save', false, false],
    ]);
  });

  test('draws a plain one as its icon and keeps the others whole', () => {
    const drawn = arrangeBarWords([check, save], [check]);

    expect(drawn.map(({ iconOnly }) => iconOnly)).toEqual([true, false]);
  });

  test('puts the destructive ones in one menu, where the first of them stood', () => {
    const drawn = arrangeBarWords([discard, remove, check, save], [discard, remove], 'small');

    expect(drawn).toHaveLength(3);
    expect(drawn[0].as).toBe(ReqoreRowActionsMenu);
    expect(drawn[0].props).toEqual({ actions: [discard, remove], size: 'small' });
    expect(drawn[0].position).toBe('left');
    expect(drawn.slice(1).map(({ iconOnly }) => iconOnly)).toEqual([false, false]);
  });

  test('hands an action that says what it wants back as it is', () => {
    const pinned = { ...check, responsive: true };

    expect(arrangeBarWords([pinned, save], [])[0]).toBe(pinned);
  });
});
