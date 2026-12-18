// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: an element drawn as a button is pressed from the keyboard the way a `<button>`
// is, by one helper (`src/helpers/press.ts`).
//
// Each component wrote its own Enter and Space handler, and each differed: some pressed when a key
// came from a control inside the element (a link in a description toggled the accordion around
// it), some prevented a key another handler had taken, and one focusable button had no handler
// at all, so it could be reached from the keyboard and never pressed. `pressOnEnterOrSpace`
// presses with a real click; `isPressKey` names the keys where the click lives elsewhere.

const SRC = join(process.cwd(), 'src');
const PRESS_HELPER = join(SRC, 'helpers', 'press.ts');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== 'stories') out.push(...walk(p));
    } else if (/\.tsx?$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

/** The source without its comments, which may name the keys to explain them. */
const withoutComments = (source: string) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/.*$/gm, '$1');

/** A key compared with Space, the key only a press handler cares about. */
const SPACE_KEY = /\bkey\s*[!=]==?\s*(' '|"Spacebar"|'Spacebar'|" ")|\bcode\s*[!=]==?\s*'Space'/;

/** An element drawn as a button. */
const BUTTON_ROLE = /role(=|:\s*)(\{?\s*[^}\n]*)?'button'/;

/** How far from its role an element's other attributes are written. */
const ATTRIBUTE_WINDOW = 12;

/** Lines where a focusable element drawn as a button takes no key. */
const buttonsWithoutKeys = (source: string) => {
  const lines = source.split('\n');

  return lines.flatMap((line, index) => {
    if (!BUTTON_ROLE.test(line)) {
      return [];
    }
    const around = lines
      .slice(Math.max(0, index - ATTRIBUTE_WINDOW), index + ATTRIBUTE_WINDOW + 1)
      .join('\n');

    // An element out of the tab order (a clear button inside an input) takes no keys of its own.
    return /\btabIndex\b/.test(around) && !/\bonKeyDown\b/.test(around) ? [index + 1] : [];
  });
};

describe('press keys are shared', () => {
  const files = walk(SRC).filter((file) => file !== PRESS_HELPER);

  test('no component compares a key with Space: `pressOnEnterOrSpace` or `isPressKey` does', () => {
    const found: string[] = [];
    for (const file of files) {
      withoutComments(readFileSync(file, 'utf8'))
        .split('\n')
        .forEach((line, index) => {
          if (SPACE_KEY.test(line)) {
            found.push(`${relative(process.cwd(), file)}:${index + 1}: ${line.trim()}`);
          }
        });
    }
    expect(found).toEqual([]);
  });

  test('every focusable element drawn as a button takes its keys', () => {
    const found = files.flatMap((file) =>
      buttonsWithoutKeys(withoutComments(readFileSync(file, 'utf8'))).map(
        (line) => `${relative(process.cwd(), file)}:${line}`
      )
    );
    expect(found).toEqual([]);
  });

  test('the gate finds a hand-written press and a button without keys', () => {
    expect(SPACE_KEY.test("if (event.key === 'Enter' || event.key === ' ') {")).toBe(true);
    expect(SPACE_KEY.test("if (e.key !== 'Enter' && e.key !== ' ') return;")).toBe(true);
    expect(SPACE_KEY.test("if (event.key === 'Enter') {")).toBe(false);
    expect(SPACE_KEY.test(withoutComments("// Enter or Space (key === ' ') presses it"))).toBe(
      false
    );

    const drawn = (attributes: string) =>
      buttonsWithoutKeys(`<Shell\n  onClick={start}\n${attributes}\n>\n  {key}\n</Shell>`);

    expect(drawn("  role='button'\n  tabIndex={0}")).toEqual([3]);
    expect(drawn("  onKeyDown={pressOnEnterOrSpace}\n  role='button'\n  tabIndex={0}")).toEqual([]);
    expect(drawn("  role={onClick ? 'button' : undefined}\n  tabIndex={0}")).toEqual([3]);
    // Out of the tab order: no keys to take.
    expect(drawn("  role='button'\n  aria-label='Clear'")).toEqual([]);
  });
});
