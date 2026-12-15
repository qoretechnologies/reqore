import { expect, waitFor } from 'storybook/test';
import type { IReqoreTableProps } from '../../components/Table';
import { flattenColumns, getColumnRenderedWidth } from '../../components/Table/helpers';
import { SIZE_TO_MODIFIER, SIZE_TO_PX } from '../../constants/sizes';
import {
  describeTableGeometryViolations,
  findTableGeometryViolations,
  IReqoreTableGeometryOptions,
} from '../../testing';

/**
 * The assertion itself: waits for the table's rows, then requires every body
 * cell's content to stay inside its cell and its row.
 *
 * Use it in the `play` of any story that renders a table. It costs one layout
 * pass and it is the thing that keeps "a row's box contains its content" true
 * as cells grow content nobody anticipated.
 */
export const expectTableContentWithinItsRows = async (
  root: HTMLElement,
  options: IReqoreTableGeometryOptions = {}
): Promise<void> => {
  await waitFor(() => {
    const rows = root.querySelectorAll(options.rowSelector ?? '.reqore-table-row');
    if (!rows.length) {
      throw new Error('table rows not rendered');
    }
  });

  const violations = findTableGeometryViolations(root, options);

  await expect(
    violations.length,
    violations.length
      ? `${violations.length} cell(s) overflow their box:\n${describeTableGeometryViolations(violations)}`
      : ''
  ).toBe(0);
};

/**
 * Every column the story gives a width (and no `grow`) renders at that width - scaled by the table's size and
 * kept between its `minWidth` and `maxWidth` - its header cell and its body cells alike: a header too long for
 * it is cut, never the column widened. A width narrower than a button of the table's size is drawn a button
 * wide, as its header is one (`floorColumnsAtTheirButtons`). Columns with actions are left out (as wide as their
 * buttons, or folded into a menu, which has its own width), and so are columns the story does not draw.
 */
export const expectSetWidthColumnsAtTheirWidth = (
  canvasElement: HTMLElement,
  args: Partial<IReqoreTableProps>
) => {
  const modifier = SIZE_TO_MODIFIER[args.size ?? 'normal'];
  for (const column of flattenColumns(args.columns ?? [])) {
    if (!column.width || column.grow || column.resizedWidth || column.show === false || column.cell?.actions) {
      continue;
    }
    const cells = canvasElement.querySelectorAll<HTMLElement>(
      `[data-reqore-table-column-id='${column.dataId}']`
    );
    if (!cells.length) {
      continue;
    }
    const width = Math.max(
      getColumnRenderedWidth({ ...column, width: column.width * modifier }),
      SIZE_TO_PX[args.size ?? 'normal']
    );
    for (const cell of Array.from(cells)) {
      const drawn = cell.getBoundingClientRect().width;
      expect(
        Math.abs(drawn - width),
        `the ${column.dataId} column was given ${width}px; a ${cell.closest('.reqore-table-header-wrapper') ? 'header' : 'body'} cell is ${drawn}px`
      ).toBeLessThanOrEqual(1);
    }
  }
};
