import { createElement, isValidElement } from 'react';
import { IReqoreTableColumn } from '../src/components/Table';
import {
  floorColumnsAtTheirButtons,
  foldActionsColumns,
  getColumnHeaderWidth,
  getColumnRenderedWidth,
  getCutHeaderWords,
  getRowActionCounts,
  prepareColumns,
  withWholeHeaderLabel,
} from '../src/components/Table/helpers';
import { SIZE_TO_PX } from '../src/constants/sizes';

/*
 * A column given a width keeps it: its header never stretches it, and a header with more words than the width holds
 * ends in an ellipsis with the whole of it in its tooltip. A column given no width takes its header as drawn as a
 * floor, so it never shrinks its header away. jsdom has no canvas, so the words are estimated here; a browser
 * measures them (`Collections/Table › A Set Width Column Keeps Its Width`, `› All Filters Active`).
 */
const NARROW: IReqoreTableColumn = { dataId: 'slowest', width: 40, header: { label: 'Slowest 5%' } };
const FLEXIBLE: IReqoreTableColumn = { dataId: 'slowest', header: { label: 'Slowest 5%' } };

describe('a column given a width keeps it', () => {
  it('is drawn at its width, however long its header', () => {
    const [column] = prepareColumns([NARROW], {});

    expect(getColumnHeaderWidth(NARROW)).toBeGreaterThan(40);
    expect(column.minWidth).toBeUndefined();
    expect(getColumnRenderedWidth(column)).toBe(40);
  });

  it('is not widened by its header icon', () => {
    const [column] = prepareColumns([{ ...NARROW, header: { ...NARROW.header, icon: 'TimeLine' } }], {});

    expect(getColumnRenderedWidth(column)).toBe(40);
  });

  it("keeps a width a reader dragged it to, below its header's", () => {
    const [column] = prepareColumns([FLEXIBLE], { slowest: { resizedWidth: 30 } });

    expect(column.minWidth).toBeUndefined();
    expect(getColumnRenderedWidth(column)).toBe(30);
  });

  it('keeps a minWidth of its own', () => {
    const [column] = prepareColumns([{ ...NARROW, minWidth: 300 }], {});

    expect(column.minWidth).toBe(300);
    expect(getColumnRenderedWidth(column)).toBe(300);
  });

  it('says the words of a header it cuts, and of none it does not', () => {
    expect(getCutHeaderWords(prepareColumns([NARROW], {})[0])).toBe('Slowest 5%');
    expect(getCutHeaderWords(prepareColumns([{ ...NARROW, width: 400 }], {})[0])).toBeUndefined();
  });
});

describe('a column given no width takes its header as a floor', () => {
  it('is as wide as its header as drawn, so the header is whole', () => {
    const [column] = prepareColumns([FLEXIBLE], {});

    expect(column.minWidth).toBe(getColumnHeaderWidth(FLEXIBLE));
    expect(getColumnRenderedWidth(column)).toBe(column.minWidth);
    expect(getCutHeaderWords(column)).toBeUndefined();
  });

  it('keeps a larger minWidth of its own', () => {
    const [column] = prepareColumns([{ ...FLEXIBLE, minWidth: 300 }], {});

    expect(column.minWidth).toBe(300);
  });

  it('stays under a cap the host set below its header, and cuts the header there', () => {
    const [column] = prepareColumns([{ ...FLEXIBLE, maxWidth: 30 }], {});

    expect(column.maxWidth).toBe(30);
    expect(getColumnRenderedWidth(column)).toBe(30);
    expect(getCutHeaderWords(column)).toBe('Slowest 5%');
  });

  it('measures what the header draws: an icon and a sort arrow take room too', () => {
    const plain = getColumnHeaderWidth(NARROW);
    const withIcon = getColumnHeaderWidth({ ...NARROW, header: { ...NARROW.header, icon: 'TimeLine' } });
    const sortable = { ...NARROW, sortable: true };

    expect(withIcon).toBeGreaterThan(plain);
    expect(getColumnHeaderWidth(sortable, 'normal', { sortIndicator: 'arrow' })).toBeGreaterThan(plain);
    expect(getColumnHeaderWidth(sortable, 'normal', { sortIndicator: 'wash' })).toBe(plain);
  });

  it("follows the table's header type: words not in capitals take less room", () => {
    expect(getColumnHeaderWidth(NARROW, 'normal', { headerEffect: { uppercase: false } })).toBeLessThanOrEqual(
      getColumnHeaderWidth(NARROW)
    );
  });

  it('leaves a header that is not words as it was', () => {
    const element = { dataId: 'custom', header: { content: 'drawn by the host' } };
    const [column] = prepareColumns([element as IReqoreTableColumn], {});

    expect(getColumnHeaderWidth(element as IReqoreTableColumn)).toBe(0);
    expect(column.minWidth).toBeUndefined();
    expect(getCutHeaderWords(column)).toBeUndefined();
  });
});

describe('the tooltip of a cut header', () => {
  it('is its whole words, before the tooltip the column gave it', () => {
    expect(withWholeHeaderLabel({ label: 'Slowest 5%' })).toBe('Slowest 5%');
    expect(withWholeHeaderLabel({ label: 'Slowest 5%', tooltip: 'Per call' })).toBe('Slowest 5%: Per call');
  });

  it('keeps the options of a tooltip given as an object', () => {
    expect(
      withWholeHeaderLabel({ label: 'Slowest 5%', tooltip: { content: 'Per call', placement: 'bottom' } })
    ).toEqual({ content: 'Slowest 5%: Per call', placement: 'bottom' });
  });

  it("draws a host's own tooltip element after the whole header", () => {
    const tooltip = withWholeHeaderLabel({
      label: 'Slowest 5%',
      tooltip: { content: createElement('strong', null, 'Per call') },
    });

    expect(typeof tooltip).toBe('object');
    expect(isValidElement((tooltip as { content: unknown }).content)).toBe(true);
  });
});

/*
 * A column is never narrower than the buttons it draws, which cannot be cut: its header's, and its row actions side
 * by side. A width set narrower ran them past the column (`Collections/Table › Compact Centered Runtime Columns`).
 */
const PING: IReqoreTableColumn = {
  dataId: 'ping',
  width: 25,
  header: { icon: 'SignalTowerLine' },
  cell: { actions: () => [{ icon: 'SignalTowerLine' }] },
};
const ROW_ACTIONS: IReqoreTableColumn = {
  dataId: 'settings',
  width: 100,
  cell: {
    // the second row draws four
    actions: (row) =>
      row.many
        ? [{ icon: 'EditLine' }, { icon: 'InformationLine' }, { icon: 'FileCopyLine' }, { icon: 'DeleteBinLine' }]
        : [{ icon: 'EditLine' }],
  },
};
const ROWS = [{ many: false }, { many: true }];

describe('a column holds the buttons it draws', () => {
  it('counts the most buttons a row draws in each column of actions', () => {
    expect(getRowActionCounts([PING, ROW_ACTIONS, NARROW], ROWS)).toEqual({ ping: 1, settings: 4 });
  });

  it('never asks a hidden column for its actions', () => {
    const actions = vi.fn(() => []);

    expect(getRowActionCounts([{ ...ROW_ACTIONS, show: false, cell: { actions } }], ROWS)).toEqual({});
    expect(actions).not.toHaveBeenCalled();
  });

  it('is as wide as one button, below a set width its header button cannot fit in', () => {
    const [column] = floorColumnsAtTheirButtons(prepareColumns([PING], {}, 'small'), { ping: 1 }, 'small');

    expect(getColumnRenderedWidth(column)).toBe(SIZE_TO_PX.small);
  });

  it("is as wide as its widest row's buttons, side by side", () => {
    const counts = getRowActionCounts([ROW_ACTIONS], ROWS);
    const [column] = floorColumnsAtTheirButtons(prepareColumns([ROW_ACTIONS], {}, 'small'), counts, 'small');

    expect(getColumnRenderedWidth(column)).toBe(4 * SIZE_TO_PX.small);
  });

  it('keeps a width that holds its buttons, and a column with no buttons but its header keeps one', () => {
    const wide = { ...ROW_ACTIONS, width: 200 };
    const [kept, narrow] = floorColumnsAtTheirButtons(
      prepareColumns([wide, { ...NARROW, width: 20 }], {}, 'normal'),
      { settings: 4 },
      'normal'
    );

    expect(getColumnRenderedWidth(kept)).toBe(200);
    expect(getColumnRenderedWidth(narrow)).toBe(SIZE_TO_PX.normal);
  });

  it("floors a group's columns", () => {
    const [group] = floorColumnsAtTheirButtons(
      [{ dataId: 'group', header: { label: 'Group', columns: [{ ...PING, width: 10 }] } }],
      { ping: 1 },
      'normal'
    );

    expect(getColumnRenderedWidth(group.header!.columns![0])).toBe(SIZE_TO_PX.normal);
  });

  it('gives way to a fold: a folded column holds its one menu button', () => {
    const counts = getRowActionCounts([ROW_ACTIONS], ROWS);
    const [column] = foldActionsColumns(
      floorColumnsAtTheirButtons(prepareColumns([ROW_ACTIONS], {}, 'small'), counts, 'small'),
      ['settings'],
      'small',
      false
    );

    expect(getColumnRenderedWidth(column)).toBe(SIZE_TO_PX.small);
  });
});
