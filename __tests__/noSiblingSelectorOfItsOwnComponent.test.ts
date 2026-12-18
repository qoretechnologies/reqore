// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: a styled component never selects its own siblings with `& + &` or `& ~ &`.
//
// styled-components writes the second `&` as the component's one class, not the class of the
// props it was drawn with, so the rule of every instance on a page reaches the siblings of every
// other, and the instance injected last wins. A panel's rows took the gap of another panel on the
// same page. Where a child stands (first, last) is a prop it is given, or a selector on its own
// class (`&:not(:first-child)`), which keeps to the instance.

const SRC = join(process.cwd(), 'src');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      out.push(...walk(p));
    } else if (/\.tsx?$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

/** The source without its comments, which may name the selector to explain it. */
const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' ')).replace(
    /(^|[^:])\/\/.*$/gm,
    '$1'
  );

const SIBLING_OF_ITSELF = /&\s*[+~]\s*&/;

describe('no styled component selects its own siblings', () => {
  test('`& + &` and `& ~ &` appear nowhere in the source', () => {
    const found: string[] = [];
    for (const file of walk(SRC)) {
      withoutComments(readFileSync(file, 'utf8'))
        .split('\n')
        .forEach((line, index) => {
          if (SIBLING_OF_ITSELF.test(line)) {
            found.push(`${relative(process.cwd(), file)}:${index + 1}: ${line.trim()}`);
          }
        });
    }
    expect(found).toEqual([]);
  });

  test('the gate finds the selector, and not in a comment', () => {
    expect(SIBLING_OF_ITSELF.test(withoutComments('  & + & {'))).toBe(true);
    expect(SIBLING_OF_ITSELF.test(withoutComments('  &~& {'))).toBe(true);
    expect(SIBLING_OF_ITSELF.test(withoutComments('/* writes `& + &` with one class */'))).toBe(
      false
    );
    expect(SIBLING_OF_ITSELF.test(withoutComments('// & + & would leak'))).toBe(false);
  });
});
