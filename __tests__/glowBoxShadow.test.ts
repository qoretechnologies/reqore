import { getGlowBoxShadow, getGlowShadows, IReqoreEffectGlow } from '../src/components/Effect';
import { DEFAULT_THEME } from '../src/constants/theme';

/* The glow is a `box-shadow`; surfaces that paint shadow layers of their own
 * (a raised highlight, an inset ring) compose this string with theirs, so its
 * exact shape is a contract. */

test('paints blur, spread and colour', () => {
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', blur: 10, size: 3 })).toBe(
    '0 0 10px 3px #ff0000'
  );
});

test('defaults to no blur and a 2px spread, inset when asked', () => {
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', inset: true })).toBe(
    'inset 0 0 0px 2px #ff0000'
  );
});

test('honours opacity, as the text glow already did', () => {
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', blur: 4, opacity: 0.5 })).toBe(
    '0 0 4px 2px rgba(255,0,0,0.5)'
  );
  // Full opacity is the plain colour, not an rgba() of it.
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', opacity: 1 })).toBe(
    '0 0 0px 2px #ff0000'
  );
});

test('offsets a glow when x / y are set', () => {
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', blur: 20, x: -14, y: 6 })).toBe(
    '-14px 6px 20px 2px #ff0000'
  );
});

test('paints a list of glows as one shadow, first on top', () => {
  expect(
    getGlowBoxShadow(DEFAULT_THEME, [
      { color: '#ff0000', blur: 20, x: -14 },
      { color: '#00ff00', blur: 20, x: 14 },
    ])
  ).toBe('-14px 0 20px 2px #ff0000, 14px 0 20px 2px #00ff00');
});

test('paints an exact spread when one is given: none, or one inside the edge', () => {
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', blur: 18, spread: 0 })).toBe(
    '0 0 18px 0px #ff0000'
  );
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', blur: 6, spread: -4 })).toBe(
    '0 0 6px -4px #ff0000'
  );
  // `size` 0 is still the default spread
  expect(getGlowBoxShadow(DEFAULT_THEME, { color: '#ff0000', size: 0 })).toBe(
    '0 0 0px 2px #ff0000'
  );
});

const HALO: IReqoreEffectGlow = { color: '#00ff00', blur: 18, spread: 0, when: 'rest' };
const RING: IReqoreEffectGlow = { color: '#ff0000', when: 'hover' };

test('draws a resting halo at rest and a hover ring in its place under the pointer', () => {
  expect(getGlowShadows(DEFAULT_THEME, [HALO, RING])).toEqual({
    rest: '0 0 18px 0px #00ff00',
    states: [{ states: ['hover'], shadow: '0 0 0px 2px #ff0000' }],
  });
});

test("draws a surface's own layers under its glows in every state", () => {
  expect(getGlowShadows(DEFAULT_THEME, [HALO, RING], 'inset 0 1px 0 #ffffff')).toEqual({
    rest: '0 0 18px 0px #00ff00, inset 0 1px 0 #ffffff',
    states: [{ states: ['hover'], shadow: '0 0 0px 2px #ff0000, inset 0 1px 0 #ffffff' }],
  });
  // a resting glow alone leaves nothing drawn under the pointer
  expect(getGlowShadows(DEFAULT_THEME, HALO).states).toEqual([
    { states: ['hover'], shadow: 'none' },
  ]);
});

test('gives each combination of the states that change what is drawn, fewest first', () => {
  const focus: IReqoreEffectGlow = { color: '#0000ff', when: 'focus' };
  const { states } = getGlowShadows(DEFAULT_THEME, [HALO, RING, focus]);

  expect(states.map(({ states: held }) => held)).toEqual([
    ['hover'],
    ['focus'],
    ['hover', 'focus'],
  ]);
  // focused and hovered: the ring and the focus glow, the halo gone
  expect(states[2].shadow).toBe('0 0 0px 2px #ff0000, 0 0 0px 2px #0000ff');
  // focused at rest: the halo and the focus glow
  expect(states[1].shadow).toBe('0 0 18px 0px #00ff00, 0 0 0px 2px #0000ff');
});

test('a glow without its own when follows the first, as a list always has', () => {
  expect(
    getGlowShadows(DEFAULT_THEME, [{ color: '#ff0000', when: 'hover' }, { color: '#00ff00' }])
  ).toEqual({
    rest: undefined,
    states: [{ states: ['hover'], shadow: '0 0 0px 2px #ff0000, 0 0 0px 2px #00ff00' }],
  });
  // one glow drawn always: one shadow, no rule for any state
  expect(getGlowShadows(DEFAULT_THEME, { color: '#ff0000' })).toEqual({
    rest: '0 0 0px 2px #ff0000',
    states: [],
  });
});
