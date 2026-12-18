// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: a story that reads its own animation, transition or backdrop filter lifts the
// screenshot tool's capture stylesheet through `withTheCaptureSheetLifted`
// (src/stories/utils/captureSheet.ts), never by its id. The sheet stays on the page after a
// capture, so such a play fails whenever it runs after a captured story; three stories had each
// written their own way around it, one of which never put the sheet back.

const STORIES = join(process.cwd(), 'src', 'stories');
const HELPER = join(STORIES, 'utils', 'captureSheet.ts');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      out.push(...walk(p));
    } else if (/\.(tsx?|mts)$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

describe("the capture's stylesheet is lifted in one place", () => {
  test('only the helper names its id', () => {
    const found = walk(STORIES)
      .filter((file) => file !== HELPER)
      .filter((file) => readFileSync(file, 'utf8').includes('__qlip-capture-style-overrides'))
      .map((file) => relative(process.cwd(), file));

    expect(found).toEqual([]);
  });
});
