// Copyright 2026 Qore Technologies, s.r.o.
import { StoryObj } from '@storybook/react';
import { noop } from 'lodash';
import { expect, waitFor } from 'storybook/test';
import {
  ReqoreButton,
  ReqoreControlGroup,
  ReqoreP,
  ReqorePanel,
  ReqoreTag,
} from '../../index';
import { REQORE_TAP_AREA } from '../../styles';
import { StoryMeta } from '../utils';
import { expectTapAreaBeside } from '../utils/tapArea';
import { PHONE_STORY, withTouchScreen } from '../utils/touchScreen';

const meta = {
  title: 'Utilities/Tap Area',
  component: ReqoreButton,
} as StoryMeta<typeof ReqoreButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const EDGE_DEPTH = 3;

/**
 * A form's nested group: a panel with no padding whose content ends in a line with a small Remove
 * button, which has a finger's area (`tapArea`) and sits flush with the content's right and bottom
 * edges. Above the line, the group it holds, down to three.
 */
const EdgeGroup = ({ depth = 1 }: { depth?: number }) => (
  <ReqorePanel className='edge-group' label={`Group ${depth}`} padded={false} flat={false}>
    {depth < EDGE_DEPTH ? <EdgeGroup depth={depth + 1} /> : null}
    <ReqoreControlGroup fluid spaceBetween verticalAlign='center'>
      <ReqoreP size='small'>Sends each order to the warehouse</ReqoreP>
      <ReqoreButton
        className='edge-button'
        icon='DeleteBinLine'
        size='small'
        tooltip='Remove'
        tapArea
        fixed
      />
    </ReqoreControlGroup>
  </ReqorePanel>
);

const isCoarse = () => window.matchMedia('(pointer: coarse)').matches;

export const ATapAreaScrollsNoBoxOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders, on a phone (390px), three nested groups of a form, each a panel with no padding whose content ends in a small Remove button with a finger's area (`tapArea`, 44px each way), flush with the content's right and bottom edges. The area reaches past those edges unseen, and no panel's content can be scrolled by it, sideways or down; a finger just beside a button, or just above one under a group, still reaches it.",
      },
    },
  },
  render: () => (
    <div style={{ padding: 16 }}>
      <EdgeGroup />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async (touch) => {
      const buttons = await waitFor(() => {
        const found = Array.from(canvasElement.querySelectorAll<HTMLElement>('.edge-button'));
        expect(found).toHaveLength(EDGE_DEPTH);
        return found;
      });

      for (const button of buttons) {
        const content = button.closest<HTMLElement>('.reqore-panel-content')!;

        if (isCoarse()) {
          // the area does reach past the edges of the content the button ends
          const box = button.getBoundingClientRect();
          const edge = content.getBoundingClientRect();
          const reach = (across: number) => (REQORE_TAP_AREA - across) / 2;
          await expect(box.right + reach(box.width)).toBeGreaterThan(edge.right + 1);
          await expect(box.bottom + reach(box.height)).toBeGreaterThan(edge.bottom + 1);
        }
        // and the content has nothing to scroll by it
        await expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
        await expect(content.scrollHeight).toBeLessThanOrEqual(content.clientHeight);
      }

      // the area is a touch screen's: where the browser is not one, there is nothing to reach
      if (touch.real) {
        for (const button of buttons) {
          await expectTapAreaBeside(button, 'left');
          // above a line is the group it holds; above the innermost line is its title, past the
          // edge of the content, which cuts the area there as any scrolling box cuts what it holds
          if (button.closest('.reqore-panel-content')!.querySelector('.edge-group')) {
            await expectTapAreaBeside(button, 'top');
          }
        }
      }
    });
  },
};

/**
 * Reqore's rows that hold a control with a finger's area: a panel's title with a badge whose action
 * has one, a key/value tag with an action and a remove cross, and words beside a small button.
 */
const RowsWithControls = ({ withArea }: { withArea: boolean }) => {
  const tapArea = withArea || undefined;

  return (
    <ReqoreControlGroup
      vertical
      gapSize='big'
      className={withArea ? 'rows-with-area' : 'rows-without-area'}
    >
      <ReqorePanel
        className='row'
        label='Orders'
        badge={[{ label: 'db', actions: [{ icon: 'EditLine', onClick: noop, tapArea }] }]}
      />
      <ReqoreControlGroup className='row'>
        <ReqoreTag
          labelKey='status'
          label='failed'
          actions={[{ icon: 'EditLine', onClick: noop, tapArea }]}
          onRemoveClick={noop}
          removeTapArea={tapArea}
        />
      </ReqoreControlGroup>
      <ReqoreControlGroup className='row' verticalAlign='center'>
        <ReqoreP>Nightly export</ReqoreP>
        <ReqoreButton icon='EditLine' size='small' tooltip='Edit' tapArea={tapArea} />
      </ReqoreControlGroup>
    </ReqoreControlGroup>
  );
};

const DRAWN_IN_A_ROW = [
  '.reqore-panel-title-label-box',
  '.reqore-tag-label',
  '.reqore-tag-key-content',
  '.reqore-paragraph',
  '.reqore-tag-action',
  '.reqore-tag-remove',
  '.reqore-button',
].join(', ');

/** What is drawn in a row, words and controls, each with where it sits in the row. */
const placesIn = (row: Element) => {
  const top = row.getBoundingClientRect().top;

  return Array.from(row.querySelectorAll(DRAWN_IN_A_ROW)).map((element) => {
    const box = element.getBoundingClientRect();
    const what = element.className.toString().split(' ').pop();

    return { what, top: box.top - top, left: box.left };
  });
};

export const ATapAreaMovesNoWordsOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders, on a phone (390px), Reqore's rows that hold a control with a finger's area (`tapArea`): a panel's title with a badge whose action has one, a key/value tag whose action and remove cross have one, and words beside a small button; then the same rows without the areas. Every word and every control sits where it sits without its area.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='huge' style={{ padding: 16 }}>
      <RowsWithControls withArea />
      <RowsWithControls withArea={false} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async () => {
      const [withArea, without] = await waitFor(() => {
        const found = ['.rows-with-area', '.rows-without-area'].map((rows) =>
          Array.from(canvasElement.querySelectorAll(`${rows} > .row`))
        );
        expect(found[0]).toHaveLength(3);
        expect(found[0][0].querySelector('.reqore-tag-action')).toBeTruthy();
        return found;
      });

      for (const [index, row] of withArea.entries()) {
        const places = placesIn(row);
        const twins = placesIn(without[index]);

        await expect(places.map(({ what }) => what)).toEqual(twins.map(({ what }) => what));
        for (const [at, { what, top, left }] of places.entries()) {
          // named, so a word that moved says which
          await expect({ what, moved: Math.abs(top - twins[at].top) >= 0.5 }).toEqual({
            what,
            moved: false,
          });
          await expect(Math.abs(left - twins[at].left)).toBeLessThan(0.5);
        }
      }
    });
  },
};
