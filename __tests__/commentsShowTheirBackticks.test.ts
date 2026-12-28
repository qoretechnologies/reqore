// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: a doc comment or a line comment writes a backtick as it is, never as `\``.
//
// Inside a styled-components template a backtick has to be escaped, comment or not, because the
// comment is part of the template's text. Outside one the backslash is drawn: an editor's tooltip
// and the API docs showed `\`gapSize\``. A comment that shows code holding a template literal
// (`${…}` in it) escapes its backticks on purpose and is left alone.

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

/** A line of a doc comment (`/**`, ` * …`) or a line comment (`// …`). */
const COMMENT_LINE = /^\s*(\*|\/\/|\/\*\*)/;

describe('comments show their backticks as they are', () => {
  test('no doc or line comment escapes a backtick', () => {
    const found: string[] = [];
    for (const file of walk(SRC)) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (COMMENT_LINE.test(line) && line.includes('\\`') && !line.includes('${')) {
            found.push(`${relative(process.cwd(), file)}:${index + 1}: ${line.trim()}`);
          }
        });
    }

    expect(found).toEqual([]);
  });
});
