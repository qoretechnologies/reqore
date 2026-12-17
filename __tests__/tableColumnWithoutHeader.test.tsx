import { render } from '@testing-library/react';
import { ReqoreLayoutContent, ReqoreTable, ReqoreUIProvider } from '../src';
import { IReqoreTableColumn } from '../src/components/Table';

const rows = [
  { id: 1, firstName: 'Jane', lastName: 'Doe' },
  { id: 2, firstName: 'John', lastName: 'Smith' },
];

const renderTable = (columns: IReqoreTableColumn[]) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable columns={columns} data={rows} height={300} />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

describe('a table column without a header', () => {
  test('is drawn with an empty header cell, and the table with it', () => {
    renderTable([
      { dataId: 'id', header: { label: 'ID' }, width: 60 },
      // `header` is optional on a column
      { dataId: 'firstName', grow: 1 },
    ]);

    expect(document.querySelectorAll('.reqore-table-header-cell')).toHaveLength(2);
    expect(document.body).toHaveTextContent('Jane');
  });

  test('inside a group of columns, as well', () => {
    renderTable([
      { dataId: 'id', header: { label: 'ID' }, width: 60 },
      {
        dataId: 'name',
        header: {
          label: 'Name',
          columns: [{ dataId: 'firstName', grow: 1 }, { dataId: 'lastName', grow: 1 }],
        },
      },
    ]);

    expect(document.querySelectorAll('.reqore-table-column-group-header')).toHaveLength(1);
    // the group's two columns, neither with a header, each drawn with an empty one
    const inTheGroup = '.reqore-table-column-group .reqore-table-headers .reqore-table-header-cell';
    expect(document.querySelectorAll(inTheGroup)).toHaveLength(2);
    expect(document.body).toHaveTextContent('Smith');
  });
});
