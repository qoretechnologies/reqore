import { render } from '@testing-library/react';
import {
  ReqoreAvatar,
  ReqoreAvatarGroup,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreSurfaceContext,
  ReqoreUIProvider,
} from '../src';

const draw = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const PEOPLE = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Edsger Dijkstra', 'Barbara Liskov'];

const People = (props: Partial<React.ComponentProps<typeof ReqoreAvatarGroup>>) => (
  <ReqoreAvatarGroup {...props}>
    {PEOPLE.map((name) => (
      <ReqoreAvatar key={name} label={name} initials className='person' />
    ))}
  </ReqoreAvatarGroup>
);

const circles = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.reqore-avatar-group > .reqore-avatar'));
const overflow = () => document.querySelector<HTMLElement>('.reqore-avatar-group-overflow');

describe('ReqoreAvatarGroup', () => {
  test('draws every avatar, in order and at its size, with no "+N" when there is no max', () => {
    draw(<People size='big' />);

    expect(circles().map((circle) => circle.getAttribute('aria-label'))).toEqual(PEOPLE);
    expect(overflow()).toBeNull();
    // big avatars are 40px
    circles().forEach((circle) => expect(getComputedStyle(circle).width).toBe('40px'));
    expect(document.querySelector('.reqore-avatar-group')).toHaveAttribute('role', 'group');
  });

  test('draws initials in the middle of the part of their circle that shows', () => {
    draw(<People overlap={12} />);
    const [first, ...rest] = circles().map(
      (circle) => getComputedStyle(circle.querySelector('.reqore-avatar-initials')!).left
    );

    // the first is under no other; the rest move by half of the 12px and the 2px ring over them
    expect(first).not.toBe('7px');
    expect(rest).toEqual(['7px', '7px', '7px', '7px']);
  });

  test('draws max circles at most, a "+N" standing for the rest', () => {
    draw(<People max={4} />);

    expect(circles()).toHaveLength(4);
    expect(document.querySelectorAll('.person')).toHaveLength(3);
    expect(overflow()).toHaveTextContent('+2');
    expect(overflow()).toHaveAttribute('aria-label', '2 more');
  });

  test('draws everyone where they fit in max, and at least one avatar beside the "+N"', () => {
    const { unmount } = draw(<People max={5} />);

    expect(document.querySelectorAll('.person')).toHaveLength(5);
    expect(overflow()).toBeNull();
    unmount();

    draw(<People max={1} />);
    expect(document.querySelectorAll('.person')).toHaveLength(1);
    expect(overflow()).toHaveTextContent('+4');
  });

  test('names the "+N" with overflowLabel, a string or a function of how many', () => {
    const { unmount } = draw(<People max={3} overflowLabel={(hidden) => `${hidden} others`} />);

    expect(overflow()).toHaveAttribute('aria-label', '3 others');
    unmount();

    draw(<People max={3} overflowLabel='The rest of the team' />);
    expect(overflow()).toHaveAttribute('aria-label', 'The rest of the team');
  });

  test('lays each avatar over the one before it, a quarter of its diameter or overlap px', () => {
    const { unmount } = draw(<People />);
    const [first, second] = circles().map((circle) => getComputedStyle(circle));

    // normal avatars are 32px: a quarter is 8
    expect(second.marginLeft).toBe('-8px');
    expect(first.marginLeft).not.toBe('-8px');
    // the first on top
    expect(Number(first.zIndex)).toBeGreaterThan(Number(second.zIndex));
    unmount();

    draw(<People overlap={4} />);
    expect(getComputedStyle(circles()[1]).marginLeft).toBe('-4px');
  });

  test('rings each avatar in the surface it sits on, or in ringColor', () => {
    const ringOf = () => getComputedStyle(circles()[0]).boxShadow;
    const { unmount } = draw(
      <ReqoreSurfaceContext.Provider value={{ surface: '#2f5d7c', words: '#ffffff' }}>
        <People />
      </ReqoreSurfaceContext.Provider>
    );

    expect(ringOf()).toMatch(/#2f5d7c|rgb\(47, 93, 124\)/);
    unmount();

    draw(<People ringColor='#d9a46b' />);
    expect(ringOf()).toMatch(/#d9a46b|rgb\(217, 164, 107\)/);
  });

  test('hands its theme to its avatars, as a container does', () => {
    const edgeOf = (selector: string) =>
      getComputedStyle(document.querySelector(selector) as HTMLElement).borderColor;

    draw(
      <>
        <ReqoreAvatar label='Outside' flat={false} className='outside' />
        <ReqoreAvatarGroup customTheme={{ main: '#6b2a8a' }}>
          <ReqoreAvatar label='Inside' flat={false} className='inside' />
          <ReqoreAvatar label='Apart' flat={false} className='apart' inheritCustomTheme={false} />
        </ReqoreAvatarGroup>
      </>
    );

    expect(edgeOf('.inside')).not.toBe(edgeOf('.outside'));
    expect(edgeOf('.apart')).toBe(edgeOf('.outside'));
  });

  test('keeps its own props off its element', () => {
    draw(<People max={3} overlap={4} ringColor='#d9a46b' overflowLabel='Others' />);

    const group = document.querySelector('.reqore-avatar-group') as HTMLElement;

    ['max', 'overlap', 'ringcolor', 'overflowlabel', 'size'].forEach((name) =>
      expect(group).not.toHaveAttribute(name)
    );
  });
});

describe('ReqoreAvatar imageFit', () => {
  const PICTURE =
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E';

  test('fills the circle with a picture by default, cropping what runs past it', () => {
    draw(<ReqoreAvatar label='Ada Lovelace' image={PICTURE} />);

    const image = getComputedStyle(document.querySelector('.reqore-avatar-image')!);

    expect(image.objectFit).toBe('cover');
    expect(image.paddingTop).toBe('0px');
  });

  test("sets a logo inside the circle with imageFit='contain', its corners kept in", () => {
    draw(<ReqoreAvatar label='Billing service' image={PICTURE} imageFit='contain' size='big' />);

    const image = getComputedStyle(document.querySelector('.reqore-avatar-image')!);

    expect(image.objectFit).toBe('contain');
    // a square inside a 40px circle: about 15% of it on each side
    expect(image.paddingTop).toBe('6px');
    expect(image.boxSizing).toBe('border-box');
  });
});
