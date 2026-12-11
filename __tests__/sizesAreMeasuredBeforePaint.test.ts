// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: a component measures an element with `useMeasuredSize`, never react-use's `useMeasure`.
//
// `useMeasure` answers from a ResizeObserver after React has committed, so the first frame is drawn
// with a size of 0: a table painted without its width-dependent columns, a panel in its narrow
// form, a segmented control folded, and each snapped to its real layout a frame later.
// `src/hooks/useMeasuredSize.ts` reads the element from layout in its ref callback, before paint,
// and keeps it current with the observer from there.
//
// Stories are left out: a story may show the old behaviour on purpose.

const SRC = join(process.cwd(), 'src');
const STORIES = join(SRC, 'stories');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      out.push(...walk(p));
    } else if (/\.tsx?$/.test(name) && !/\.(stories|test)\.tsx?$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

/** An import of `useMeasure` (alone or among others) from react-use, on one line or across several. */
const IMPORTS_USE_MEASURE = /import\s*\{[^}]*\buseMeasure\b[^}]*\}\s*from\s*['"]react-use(\/[^'"]*)?['"]/;
const IMPORTS_USE_MEASURE_DEFAULT = /import\s+\w+\s+from\s*['"]react-use\/lib\/useMeasure['"]/;

const offenders = (): string[] =>
  walk(SRC)
    .filter((file) => !file.startsWith(STORIES))
    .filter((file) => {
      const text = readFileSync(file, 'utf8');
      return IMPORTS_USE_MEASURE.test(text) || IMPORTS_USE_MEASURE_DEFAULT.test(text);
    })
    .map((file) => relative(process.cwd(), file));

describe('Sizes are measured before paint', () => {
  test('the scan reads the library source, and the hook is there', () => {
    const files = walk(SRC);
    expect(files).toContain(join(SRC, 'hooks', 'useMeasuredSize.ts'));
    expect(files.some((file) => file.endsWith(join('components', 'Panel', 'index.tsx')))).toBe(true);
  });

  test('the patterns catch the imports the components had', () => {
    expect(IMPORTS_USE_MEASURE.test("import { useMeasure } from 'react-use';")).toBe(true);
    expect(IMPORTS_USE_MEASURE.test("import { useMeasure, useUpdateEffect } from 'react-use';")).toBe(true);
    expect(IMPORTS_USE_MEASURE.test("import {\n  useDebounce,\n  useMeasure,\n} from 'react-use';")).toBe(true);
    expect(IMPORTS_USE_MEASURE_DEFAULT.test("import useMeasure from 'react-use/lib/useMeasure';")).toBe(true);
    expect(IMPORTS_USE_MEASURE.test("import { useUpdateEffect } from 'react-use';")).toBe(false);
    expect(IMPORTS_USE_MEASURE.test("import { useMeasuredSize } from '../../hooks/useMeasuredSize';")).toBe(false);
  });

  test("no file imports react-use's useMeasure: measure with useMeasuredSize()", () => {
    expect(offenders()).toEqual([]);
  });
});
