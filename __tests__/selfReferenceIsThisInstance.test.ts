// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';

// Convention gate: a style that belongs to one instance never reaches it through a lone `&` after the
// start of a selector.
//
// styled-components (v5) turns `&` at the start of a selector into the instance's own class, but a lone
// `&` anywhere after it - `.row:hover > &`, `.parent:focus-within &` - into the class EVERY instance of
// the component shares. A rule written there with a value of this instance (an interpolated colour) or
// under one of its props (a conditional `css` block) applies to all of them: one clickable table cell in
// the danger intent lit every cell of a hovered row red, and one marquee that paused on hover paused
// every marquee. `&&` is the instance's own class (styled-components leaves a doubled reference alone).
//
// A lone `&` is fine in a component's static rules, where every instance holds the same value: it is
// flagged only in a `css` block or in a rule whose body interpolates a value.

const SRC = join(process.cwd(), 'src');
const STORIES = join(SRC, 'stories');
/** Where an interpolation (`${…}`) sat in a template's text. */
const HOLE = '\u0000';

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

/** The text of the matching `}` for the `{` at `open`, holes included. */
const blockBody = (text: string, open: number): string => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
};

/** Splits a selector list at its top-level commas (not those inside `:is(…)` and the like). */
const selectorParts = (prelude: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < prelude.length; i++) {
    if (prelude[i] === '(') depth++;
    if (prelude[i] === ')') depth--;
    if (prelude[i] === ',' && depth === 0) {
      parts.push(prelude.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(prelude.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
};

/** The selectors in one styled template that reach every instance where the rule means one. */
const sharedSelfReferences = (text: string, isCssBlock: boolean): string[] => {
  const css = text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => ' '.repeat(comment.length))
    // a line comment (styled-components drops them), never the `//` of a url
    .replace(/^([ \t]*)\/\/.*$/gm, (comment) => ' '.repeat(comment.length));
  const found: string[] = [];
  for (let open = css.indexOf('{'); open !== -1; open = css.indexOf('{', open + 1)) {
    const before = css.slice(0, open);
    const from = Math.max(before.lastIndexOf(';'), before.lastIndexOf('{'), before.lastIndexOf('}'));
    // a mixin interpolated on its own line before the selector is not part of it
    const prelude = before.slice(from + 1).split(new RegExp(`${HOLE}\\s*\\n`)).pop()!.trim();
    if (!prelude || prelude.startsWith('@')) continue;
    const body = blockBody(css, open);
    if (!isCssBlock && !body.includes(HOLE)) continue;
    for (const selector of selectorParts(prelude)) {
      const first = selector.indexOf('&');
      if (first > 0 && !selector.includes('&&')) found.push(selector.replace(new RegExp(HOLE, 'g'), '${…}'));
    }
  }
  return found;
};

const STYLED_TAG = /^(css|styled\b)/;

/** Every offending selector in a source text, as `<selector>`. */
const offendersIn = (source: string, fileName = 'source.tsx'): string[] => {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isTaggedTemplateExpression(node) && STYLED_TAG.test(node.tag.getText(file))) {
      const { template } = node;
      const text = ts.isNoSubstitutionTemplateLiteral(template)
        ? template.text
        : template.head.text + template.templateSpans.map((span) => HOLE + span.literal.text).join('');
      const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
      for (const selector of sharedSelfReferences(text, node.tag.getText(file) === 'css')) {
        found.push(`${fileName}:${line} "${selector}"`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
};

describe('A self-reference after the start of a selector is this instance', () => {
  test('the scan reads the library source', () => {
    const files = walk(SRC);
    expect(files.some((file) => file.endsWith(join('components', 'Table', 'cell.tsx')))).toBe(true);
    expect(files.some((file) => file.startsWith(STORIES))).toBe(true);
  });

  test('the scan catches the shapes that leaked, and leaves alone what does not', () => {
    // a conditional block: every instance once one has the prop
    expect(
      offendersIn('const a = (p) => p.on && css`\n  .parent:hover & {\n    opacity: 1;\n  }\n`;')
    ).toHaveLength(1);
    // a value of this instance, in a styled template's rule
    expect(
      offendersIn('const A = styled.div`\n  .row:hover > & {\n    color: ${({ c }) => c};\n  }\n`;')
    ).toHaveLength(1);
    // one of a list
    expect(
      offendersIn('const a = css`\n  &:hover,\n  .row:focus-within & {\n    opacity: 1;\n  }\n`;')
    ).toHaveLength(1);
    // the instance's own class
    expect(offendersIn('const a = css`\n  .row:hover > && {\n    color: ${c};\n  }\n`;')).toHaveLength(0);
    // `&` first, and a static rule the same for every instance
    expect(offendersIn('const a = css`\n  &:hover .x {\n    color: ${c};\n  }\n`;')).toHaveLength(0);
    expect(offendersIn('const A = styled.div`\n  .row:hover & {\n    opacity: 1;\n  }\n`;')).toHaveLength(0);
    // a line comment before a selector is not part of it
    expect(
      offendersIn('const a = css`\n  // the overlay is hidden & so is the button\n  & > * {\n    color: ${c};\n  }\n`;')
    ).toHaveLength(0);
    // a mixin on the line before a selector is not part of it
    expect(offendersIn('const a = css`\n  ${mixin}\n  &:hover {\n    color: ${c};\n  }\n`;')).toHaveLength(0);
  });

  test('no rule of one instance reaches every instance: write && after the start of a selector', () => {
    const offenders = walk(SRC)
      .filter((file) => !file.startsWith(STORIES))
      .flatMap((file) => offendersIn(readFileSync(file, 'utf8'), relative(process.cwd(), file)));
    expect(offenders).toEqual([]);
  });
});
