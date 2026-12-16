import { StoryObj } from '@storybook/react';
import { expect, waitFor } from 'storybook/test';
import { ReqoreButton, ReqoreCardStack, ReqoreP, ReqorePanel, ReqoreTag } from '../..';
import { IReqoreCardStackProps } from '../../components/CardStack';
import { StoryMeta } from '../utils';
import { dragPointer } from '../utils/pointer';
import { phoneParameters } from '../Tier/plans';

const meta = {
  title: 'Other/Card Stack',
  component: ReqoreCardStack,
} as StoryMeta<typeof ReqoreCardStack>;

type Story = StoryObj<typeof meta>;

export default meta;

const CHOICES = [
  {
    name: 'Guided',
    tag: 'Recommended',
    text: 'Answer a few questions and get a setup that fits.',
    action: 'Start guided',
  },
  {
    name: 'From a template',
    text: 'Pick a ready-made starting point and adjust it.',
    action: 'Browse templates',
  },
  { name: 'On my own', text: 'Start empty and look around first.', action: 'Open the app' },
];

/** Three arbitrary cards (panels, not tiers), in a column no wider than a phone. */
const Choices = ({
  width = 360,
  ...props
}: Partial<IReqoreCardStackProps> & { width?: number }) => (
  <div style={{ maxWidth: width }}>
    <ReqoreCardStack
      stackLabel='Ways to start'
      itemNames={CHOICES.map((choice) => choice.name)}
      {...props}
    >
      {CHOICES.map((choice) => (
        <ReqorePanel key={choice.name} label={choice.name} padded fill>
          {choice.tag ? <ReqoreTag label={choice.tag} size='small' /> : null}
          <ReqoreP>{choice.text}</ReqoreP>
          <ReqoreButton fixed>{choice.action}</ReqoreButton>
        </ReqorePanel>
      ))}
    </ReqoreCardStack>
  </div>
);

const findStack = async (root: HTMLElement, layout: 'row' | 'stack') => {
  const stack = await waitFor(() => {
    const element = root.querySelector('.reqore-card-stack') as HTMLElement;

    expect(element?.getAttribute('data-layout')).toBe(layout);

    return element;
  });

  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await settled(stack);

  return stack;
};

const settled = async (stack: HTMLElement) => {
  await Promise.all(
    stack
      .getAnimations({ subtree: true })
      .map((animation) => animation.finished.catch(() => undefined))
  );
};

const frontLabel = (stack: HTMLElement) =>
  stack.querySelector('.reqore-card-stack-item-front')?.getAttribute('aria-label');

export const Row: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three arbitrary cards (panels with a tag, a line of text and a button) on a wide container: a row of equal-height columns, no stack controls.',
      },
    },
  },
  render: (args) => <Choices {...args} width={1000} />,
  play: async ({ canvasElement }) => {
    const stack = await findStack(canvasElement, 'row');

    await expect(stack.querySelector('.reqore-card-stack-controls')).toBeNull();
  },
};

export const Stack: Story = {
  parameters: {
    ...phoneParameters(),
    docs: {
      description: {
        story:
          'Renders the same three cards on a 360px phone as a stack: the first card in front, the next one behind it on the right (scaled down, dimmed and turned a little away), and under it the previous and next buttons with a dot per card. The stack and each card are named from `stackLabel` and `itemNames` ("Ways to start", "Guided, 1 of 3"), not from the cards.',
      },
    },
  },
  render: (args) => <Choices {...args} />,
  play: async ({ canvasElement }) => {
    const stack = await findStack(canvasElement, 'stack');

    await expect(stack.getAttribute('aria-label')).toBe('Ways to start');
    await expect(frontLabel(stack)).toBe('Guided, 1 of 3');
  },
};

export const StackSwipe: Story = {
  parameters: {
    ...phoneParameters(),
    docs: {
      description: {
        story:
          'Renders the stack of three cards on a 360px phone after a swipe to the left: "From a template" has come to the front, with "Guided" behind it on the left and "On my own" on the right, and its dot is the pill.',
      },
    },
  },
  render: (args) => <Choices {...args} />,
  play: async ({ canvasElement }) => {
    const stack = await findStack(canvasElement, 'stack');
    const viewport = stack.querySelector('.reqore-card-stack-viewport') as HTMLElement;
    const rect = viewport.getBoundingClientRect();

    await dragPointer(
      viewport,
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      { dx: -160, dy: 0 }
    );
    await waitFor(() => expect(frontLabel(stack)).toBe('From a template, 2 of 3'));
    await settled(stack);
    await expect(stack.getAttribute('data-active-index')).toBe('1');
  },
};
