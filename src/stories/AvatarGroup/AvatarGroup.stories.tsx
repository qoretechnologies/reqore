import { StoryObj } from '@storybook/react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ReqoreAvatar } from '../../components/Avatar';
import { ReqoreAvatarGroup } from '../../components/AvatarGroup';
import ReqoreControlGroup from '../../components/ControlGroup';
import { ReqoreP } from '../../components/Paragraph';
import { SIZES } from '../../constants/sizes';
import { ReqoreSurfaceContext } from '../../context/SurfaceContext';
import { StoryMeta } from '../utils';
import { STORY_LOGO, STORY_PORTRAIT } from '../utils/images';
import { PHONE_STORY } from '../utils/touchScreen';

const meta = {
  title: 'Display/Avatar Group',
  component: ReqoreAvatarGroup,
  parameters: {
    docs: {
      description: {
        component:
          'A row of overlapping avatars, the first on top, each ringed in the colour of the surface it sits on. Past `max` circles a "+N" stands for the rest and names them in its tooltip. `overlap` (px), `size` for every avatar, `ringColor`, `overflowLabel` and `customTheme`, which its avatars take.',
      },
    },
  },
} as StoryMeta<typeof ReqoreAvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const PEOPLE: { label: string; image?: string; initials?: boolean }[] = [
  { label: 'Ada Lovelace', image: STORY_PORTRAIT },
  { label: 'Grace Hopper', initials: true },
  { label: 'Alan Turing' },
  { label: 'Edsger Dijkstra', initials: true },
  { label: 'Barbara Liskov', initials: true },
];

const people = () =>
  PEOPLE.map((person) => <ReqoreAvatar key={person.label} {...person} className='story-person' />);

const circlesOf = (group: Element) =>
  Array.from(group.querySelectorAll<HTMLElement>(':scope > .reqore-avatar'));

const findGroups = (canvasElement: HTMLElement, count: number) =>
  waitFor(() => {
    const found = Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-avatar-group'));
    expect(found).toHaveLength(count);
    return found;
  });

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders five people with `max={4}`: three avatars (a picture, initials, the person icon), each lying a quarter of its width over the one before it with the first on top, and a "+2" for the other two.',
      },
    },
  },
  render: () => <ReqoreAvatarGroup max={4}>{people()}</ReqoreAvatarGroup>,
  play: async ({ canvasElement }) => {
    const [group] = await findGroups(canvasElement, 1);
    const circles = circlesOf(group);

    await expect(circles).toHaveLength(4);
    await expect(circles[3]).toHaveTextContent('+2');
    await expect(circles[3]).toHaveAttribute('aria-label', '2 more');

    const [first, second] = circles.map((circle) => circle.getBoundingClientRect());

    // each lies 8px (a quarter of 32) over the one before it, and the first is on top
    await expect(Math.round(first.right - second.left)).toBe(8);
    const overlap = document.elementFromPoint(first.right - 2, first.top + first.height / 2);
    await expect(circles[0].contains(overlap)).toBe(true);
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders one group of five people with `max={4}` at every size, from micro to massive: each row is larger than the one above it, its "+N" the size of its avatars.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      {SIZES.map((size) => (
        <ReqoreAvatarGroup key={size} size={size} max={4}>
          {people()}
        </ReqoreAvatarGroup>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const groups = await findGroups(canvasElement, SIZES.length);
    const widths = groups.map((group) =>
      circlesOf(group).map((circle) => Math.round(circle.getBoundingClientRect().width))
    );

    widths.forEach((row, index) => {
      // one size in a row, the "+N" too
      expect(new Set(row).size).toBe(1);
      if (index) {
        expect(row[0]).toBeGreaterThan(widths[index - 1][0]);
      }
    });
  },
};

export const Overlap: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three groups of the same people: `overlap={0}` (side by side, the rings touching), the default (a quarter of a circle) and `overlap={12}`. The letters and the person icon sit in the middle of the part of their circle that shows, so none is cut.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      {[0, undefined, 12].map((overlap) => (
        <ReqoreAvatarGroup key={String(overlap)} overlap={overlap}>
          {people()}
        </ReqoreAvatarGroup>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const groups = await findGroups(canvasElement, 3);
    const overlaps = groups.map((group) => {
      const [first, second] = circlesOf(group).map((circle) => circle.getBoundingClientRect());
      return Math.round(first.right - second.left);
    });

    await expect(overlaps).toEqual([0, 8, 12]);

    // no letter is under the circle before it
    for (const group of groups) {
      const circles = circlesOf(group);

      circles.slice(1).forEach((circle, index) => {
        const drawn = circle.querySelector('.reqore-avatar-initials, .reqore-avatar-icon');
        const words = document.createRange();
        words.selectNodeContents(drawn!);

        expect(words.getBoundingClientRect().left).toBeGreaterThanOrEqual(
          circles[index].getBoundingClientRect().right
        );
      });
    }
  },
};

const CARD = '#2f5d7c';

export const RingedInTheColourItSitsOn: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a group on a blue card that says what it paints (`ReqoreSurfaceContext`): each ring is the card\'s blue, so the circles read as cut out of it. Below it, a group given `ringColor` draws its rings in that colour.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      <div className='story-card' style={{ background: CARD, padding: 16, borderRadius: 12 }}>
        <ReqoreSurfaceContext.Provider value={{ surface: CARD, words: '#ffffff' }}>
          <ReqoreAvatarGroup className='story-on-the-card'>{people()}</ReqoreAvatarGroup>
        </ReqoreSurfaceContext.Provider>
      </div>
      <ReqoreAvatarGroup className='story-ring-given' ringColor='#d9a46b'>
        {people()}
      </ReqoreAvatarGroup>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await findGroups(canvasElement, 2);

    const ringOf = (selector: string) =>
      getComputedStyle(canvasElement.querySelector(`${selector} > .reqore-avatar`)!).boxShadow;

    await expect(ringOf('.story-on-the-card')).toContain('rgb(47, 93, 124)');
    await expect(ringOf('.story-ring-given')).toContain('rgb(217, 164, 107)');
  },
};

const APPS = ['Billing', 'Shipping', 'Inventory', 'Reports'];

export const AppLogosSetInsideTheirCircles: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the apps a template uses as a big group of logos with `imageFit="contain"`: each whole logo sits inside its circle, its corners kept clear of the edge, where `cover` (the row below) crops it to the circle.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      {(['contain', 'cover'] as const).map((imageFit) => (
        <ReqoreAvatarGroup key={imageFit} size='big' className={`story-logos-${imageFit}`}>
          {APPS.map((app) => (
            <ReqoreAvatar key={app} label={app} image={STORY_LOGO} imageFit={imageFit} />
          ))}
        </ReqoreAvatarGroup>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const [contained, covered] = await findGroups(canvasElement, 2);
    const logo = (group: HTMLElement) =>
      group.querySelector<HTMLElement>('.reqore-avatar-image')!;

    await waitFor(() => expect(logo(contained).getBoundingClientRect().width).toBeGreaterThan(0));
    await expect(getComputedStyle(logo(contained)).objectFit).toBe('contain');
    await expect(getComputedStyle(logo(covered)).objectFit).toBe('cover');

    // the contained logo's box is a square inside the 40px circle: its corners are in
    const circle = circlesOf(contained)[0].getBoundingClientRect();
    const style = getComputedStyle(logo(contained));
    const side = circle.width - 2 * parseFloat(style.paddingLeft);

    await expect(side * Math.SQRT2).toBeLessThanOrEqual(circle.width + 0.5);
  },
};

export const CustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a group with a purple `customTheme`: its avatars and its "+N" take it, and one avatar given `inheritCustomTheme={false}` keeps the app\'s.',
      },
    },
  },
  render: () => (
    <ReqoreAvatarGroup customTheme={{ main: '#6b2a8a' }} max={4}>
      <ReqoreAvatar label='Grace Hopper' initials />
      <ReqoreAvatar label='Alan Turing' className='story-apart' inheritCustomTheme={false} />
      <ReqoreAvatar label='Edsger Dijkstra' initials />
      <ReqoreAvatar label='Barbara Liskov' initials />
      <ReqoreAvatar label='Ada Lovelace' initials />
    </ReqoreAvatarGroup>
  ),
  play: async ({ canvasElement }) => {
    const [group] = await findGroups(canvasElement, 1);
    const fills = circlesOf(group).map((circle) => getComputedStyle(circle).backgroundImage);

    // the first, the third and the "+N" share the group's theme; the second keeps the app's
    await expect(fills[0]).toBe(fills[2]);
    await expect(fills[0]).toBe(fills[3]);
    await expect(fills[1]).not.toBe(fills[0]);
  },
};

export const TheRestNamedInATooltip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders five people with `max={3}`. Hovering the "+3" shows a tooltip naming the three it stands for.',
      },
    },
  },
  render: () => <ReqoreAvatarGroup max={3}>{people()}</ReqoreAvatarGroup>,
  play: async ({ canvasElement }) => {
    const [group] = await findGroups(canvasElement, 1);
    const more = circlesOf(group)[2];

    await expect(more).toHaveTextContent('+3');
    await userEvent.hover(more);
    await within(document.body).findByText('Alan Turing, Edsger Dijkstra, Barbara Liskov');
  },
};

export const InARowOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders a list of records on a phone (390px), each line a name and the group of people on it with `max={3}`: the groups keep their size and their circles stay round beside text that wraps, and no line runs past the screen.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      {['Quarterly invoices for every partner in the region', 'Returns', 'Stock count'].map(
        (record) => (
          <ReqoreControlGroup key={record} gapSize='normal' verticalAlign='center' fluid>
            <ReqoreP size='small' style={{ flex: 1, minWidth: 0 }}>
              {record}
            </ReqoreP>
            <ReqoreAvatarGroup max={3} size='small'>
              {people()}
            </ReqoreAvatarGroup>
          </ReqoreControlGroup>
        )
      )}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const groups = await findGroups(canvasElement, 3);

    groups.forEach((group) => {
      circlesOf(group).forEach((circle) => {
        const box = circle.getBoundingClientRect();
        expect(Math.round(box.width)).toBe(24);
        expect(Math.round(box.height)).toBe(24);
      });
      expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    });
  },
};
