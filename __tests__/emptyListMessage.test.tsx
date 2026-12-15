// Copyright 2026 Qore Technologies, s.r.o.
import { render, screen } from '@testing-library/react';
import { ReactElement } from 'react';
import {
  ReqoreCollection,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreTable,
  ReqoreUIProvider,
} from '../src';
import {
  NO_ITEMS_MESSAGE,
  SEARCH_EMPTY_FOR,
  SEARCH_EMPTY_HINT,
  SEARCH_EMPTY_MESSAGE,
} from '../src/constants/emptyState';

const renderInProvider = (element: ReactElement) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{element}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const ITEMS = [{ label: 'Orders' }, { label: 'Invoices' }];
const COLUMNS = [{ dataId: 'name', header: { label: 'Name' } }];
const ROWS = [{ name: 'Orders' }, { name: 'Invoices' }];

/** The sentence an emptied list says: what it has nothing for, then the searches it names. */
const searchedFor = (list: 'table' | 'collection') =>
  document.querySelector(`.reqore-${list}-empty-for`)?.textContent;

// An empty list never asks the reader to change a search they never made.
describe('an empty collection', () => {
  test('with nothing searched says there is nothing yet', () => {
    renderInProvider(<ReqoreCollection label='Variables' items={[]} filterable />);

    expect(screen.getByText(NO_ITEMS_MESSAGE)).toBeTruthy();
    expect(screen.queryByText(SEARCH_EMPTY_MESSAGE)).toBeNull();
  });

  test('emptied by a search names it after what it has nothing for, and asks for another', () => {
    renderInProvider(<ReqoreCollection items={ITEMS} filterable defaultQuery='zzz' />);

    expect(searchedFor('collection')).toBe(`${SEARCH_EMPTY_FOR} “zzz”`);
    expect(screen.getByText(SEARCH_EMPTY_HINT)).toBeTruthy();
    expect(screen.queryByText(SEARCH_EMPTY_MESSAGE)).toBeNull();
  });

  test("emptied by a search says the caller's own words, and the search under them", () => {
    renderInProvider(
      <ReqoreCollection items={ITEMS} filterable defaultQuery='zzz' emptyMessage='No variables match' />
    );

    expect(screen.getByText('No variables match')).toBeTruthy();
    expect(searchedFor('collection')).toBe('“zzz”');
    expect(screen.queryByText(SEARCH_EMPTY_HINT)).toBeNull();
  });

  test("says the caller's own message with nothing searched, or its own for no items", () => {
    const { unmount } = renderInProvider(
      <ReqoreCollection items={[]} filterable emptyMessage='No variables' />
    );

    expect(screen.getByText('No variables')).toBeTruthy();
    unmount();
    renderInProvider(
      <ReqoreCollection
        items={[]}
        filterable
        emptyMessage='No variables match'
        noItemsMessage='No variables yet'
      />
    );
    expect(screen.getByText('No variables yet')).toBeTruthy();
  });
});

describe('an empty table', () => {
  test('with nothing searched or filtered says there is nothing yet', () => {
    renderInProvider(<ReqoreTable columns={COLUMNS} data={[]} />);

    expect(screen.getByText(NO_ITEMS_MESSAGE)).toBeTruthy();
    expect(screen.queryByText(SEARCH_EMPTY_MESSAGE)).toBeNull();
  });

  test('emptied by a search names it after what it has nothing for, and asks for another', () => {
    renderInProvider(<ReqoreTable columns={COLUMNS} data={ROWS} filterable filter='zzz' />);

    expect(searchedFor('table')).toBe(`${SEARCH_EMPTY_FOR} “zzz”`);
    expect(screen.getByText(SEARCH_EMPTY_HINT)).toBeTruthy();
    expect(screen.queryByText(SEARCH_EMPTY_MESSAGE)).toBeNull();
  });

  test('emptied by a column filter names the column and the filter', () => {
    renderInProvider(
      <ReqoreTable columns={[{ ...COLUMNS[0], filter: 'zzz' }]} data={ROWS} />
    );

    expect(searchedFor('table')).toBe(`${SEARCH_EMPTY_FOR} Name “zzz”`);
    expect(screen.getByText(SEARCH_EMPTY_HINT)).toBeTruthy();
  });

  test('emptied by a search and a column filter names both, in one sentence', () => {
    renderInProvider(
      <ReqoreTable columns={[{ ...COLUMNS[0], filter: 'zz' }]} data={ROWS} filterable filter='zzz' />
    );

    expect(searchedFor('table')).toBe(`${SEARCH_EMPTY_FOR} “zzz”, Name “zz”`);
  });

  test("emptied by a search says the caller's own words, and the search under them", () => {
    renderInProvider(
      <ReqoreTable
        columns={COLUMNS}
        data={ROWS}
        filterable
        filter='zzz'
        emptyMessage='No tickets match'
      />
    );

    expect(screen.getByText('No tickets match')).toBeTruthy();
    expect(searchedFor('table')).toBe('“zzz”');
    expect(screen.queryByText(SEARCH_EMPTY_HINT)).toBeNull();
  });
});

describe('a list a filter of the page emptied (`filtered`)', () => {
  test('a collection asks for another search', () => {
    renderInProvider(<ReqoreCollection items={[]} filtered />);

    expect(screen.getByText(SEARCH_EMPTY_MESSAGE)).toBeTruthy();
    expect(document.querySelector('.reqore-collection-empty-searched')).toBeTruthy();
  });

  test("a table says the page's own words, with the search icon's class", () => {
    renderInProvider(
      <ReqoreTable columns={COLUMNS} data={[]} filtered emptyMessage='No tickets match these filters' />
    );

    expect(screen.getByText('No tickets match these filters')).toBeTruthy();
    expect(document.querySelector('.reqore-table-empty-searched')).toBeTruthy();
  });
});

// "Nothing to show for: “zzz”" and how to get the items back are one sentence, on one line where it fits; the
// way to clear the searches is on a line of its own under it (`ReqoreSearchEmpty`, the same in both lists).
describe('the sentence an emptied list says', () => {
  test.each(['table', 'collection'] as const)('is one sentence in a %s', (list) => {
    renderInProvider(
      list === 'table' ? (
        <ReqoreTable columns={COLUMNS} data={ROWS} filterable filter='zzz' />
      ) : (
        <ReqoreCollection items={ITEMS} filterable defaultQuery='zzz' />
      )
    );

    const says = document.querySelector(`.reqore-${list}-empty-says`);

    expect(says?.textContent).toBe(`${SEARCH_EMPTY_FOR} “zzz”. ${SEARCH_EMPTY_HINT}`);
    expect(says?.querySelector(`.reqore-${list}-empty-for`)).toBeTruthy();
    expect(says?.querySelector(`.reqore-${list}-empty-hint`)).toBeTruthy();
  });

  test('is followed, in a table, by the way to clear its searches, apart from it', () => {
    renderInProvider(<ReqoreTable columns={COLUMNS} data={ROWS} filterable filter='zzz' />);

    const says = document.querySelector('.reqore-table-empty-says');
    const clear = document.querySelector('.reqore-table-empty-clear');

    expect(clear).toBeTruthy();
    expect(says?.contains(clear)).toBe(false);
    expect(says?.nextElementSibling).toBe(clear);
  });
});
