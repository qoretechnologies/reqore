// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { readdirSync, readFileSync } from 'fs';
import { join, relative } from 'path';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreTag,
  ReqoreUIProvider,
} from '../src';
import { reqoreMedia } from '../src/constants/breakpoints';
import { IReqoreTheme } from '../src/constants/theme';

/**
 * A finger's tap leaves `:hover` on what it touched until the next tap somewhere else. A ring, a
 * fill or a colour drawn under the pointer therefore stayed on a phone after the finger had gone,
 * and a tapped button read as still pressed. So every look under the pointer is drawn only where
 * a pointer hovers: inside `@media ${reqoreMedia.hover}`, or `${reqoreMedia.hoverCapable}` for a
 * control revealed under the pointer (hidden there only, shown everywhere else). A finger's own
 * feedback is `:active` and the keyboard's `:focus-visible`; both stay outside.
 */

const SRC = join(__dirname, '..', 'src');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });

/** The source with its comments blanked out, every character kept in place. */
const withoutComments = (source: string) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[\s;{}(),])\/\/[^\n]*/g, (comment, before) =>
      before + comment.slice(before.length).replace(/[^\n]/g, ' ')
    );

/** A block opened by `@media ${reqoreMedia.hover} {` or `@media ${reqoreMedia.hoverCapable} {`. */
const HOVER_BLOCK = /@media\s+\$\{reqoreMedia\.(hover|hoverCapable)\}\s*$/;

/** Whether the `:hover` at `at` sits inside a block opened with a hover query. */
const insideAHoverQuery = (code: string, at: number) => {
  let depth = 0;
  for (let index = at - 1; index >= 0; index -= 1) {
    const char = code[index];
    if (char === '}') {
      depth += 1;
    } else if (char === '{') {
      if (depth > 0) {
        depth -= 1;
      } else {
        const lineStart = code.lastIndexOf('\n', index) + 1;
        if (HOVER_BLOCK.test(code.slice(lineStart, index))) return true;
      }
    }
  }
  return false;
};

/** Whether the `:hover` at `at` is a script asking what is under the pointer (`el.matches(':hover')`), not a rule. */
const inASelectorQuery = (code: string, at: number) =>
  /\.(matches|closest|querySelector|querySelectorAll)\(\s*['"`][^'"`\n]*$/.test(
    code.slice(code.lastIndexOf('\n', at - 1) + 1, at)
  );

const lineOf = (code: string, at: number) => code.slice(0, at).split('\n').length;

describe('a look under the pointer needs a pointer that hovers', () => {
  const files = sourceFiles(SRC).map((path) => ({
    name: relative(join(__dirname, '..'), path),
    code: withoutComments(readFileSync(path, 'utf8')),
  }));

  test('the scan reads the library', () => {
    expect(files.length).toBeGreaterThan(100);
    expect(files.some(({ name }) => name.endsWith('Button/index.tsx'))).toBe(true);
  });

  test('every :hover rule is drawn inside @media ${reqoreMedia.hover} (or hoverCapable)', () => {
    const ungated = files.flatMap(({ name, code }) =>
      Array.from(code.matchAll(/:hover\b/g))
        .filter((match) => !insideAHoverQuery(code, match.index!) && !inASelectorQuery(code, match.index!))
        .map((match) => `${name}:${lineOf(code, match.index!)}`)
    );

    expect(ungated).toEqual([]);
  });

  test('a hover media query is written only in constants/breakpoints.ts', () => {
    const literal = files
      .filter(({ name }) => !name.endsWith(join('constants', 'breakpoints.ts')))
      .flatMap(({ name, code }) =>
        Array.from(code.matchAll(/@media[^{]*\(\s*(any-)?hover\s*:/g)).map(
          (match) => `${name}:${lineOf(code, match.index!)}`
        )
      );

    expect(literal).toEqual([]);
  });

  test('the scan finds an ungated rule and passes a gated one', () => {
    const gated = 'css`\n  @media ${reqoreMedia.hover} {\n    &:hover {\n      color: red;\n    }\n  }\n`';
    const reveal =
      'css`\n  @media ${reqoreMedia.hoverCapable} {\n    &:not(:hover) .action { display: none; }\n  }\n`';
    const bare = 'css`\n  &:hover {\n    color: red;\n  }\n`';
    const inverse = 'css`\n  @media not all and ${reqoreMedia.hover} {\n    &:hover { color: red; }\n  }\n`';
    const commented = 'css`\n  /* &:hover is drawn elsewhere */\n  color: red;\n`';
    const scriptQuery = "expect(row.matches(':hover')).toBe(true);";

    const ungatedIn = (code: string) =>
      Array.from(withoutComments(code).matchAll(/:hover\b/g)).filter(
        (match) =>
          !insideAHoverQuery(withoutComments(code), match.index!) &&
          !inASelectorQuery(withoutComments(code), match.index!)
      ).length;

    expect(ungatedIn(gated)).toBe(0);
    expect(ungatedIn(reveal)).toBe(0);
    expect(ungatedIn(bare)).toBe(1);
    expect(ungatedIn(inverse)).toBe(1);
    expect(ungatedIn(commented)).toBe(0);
    expect(ungatedIn(scriptQuery)).toBe(0);
  });
});

/** Every style rule in the page's sheets, with the media query it sits in (if any). */
const styleRules = () => {
  const collect = (rules: CSSRuleList, media?: string): { rule: CSSStyleRule; media?: string }[] =>
    Array.from(rules).flatMap((rule) => {
      if ((rule as CSSMediaRule).media && (rule as CSSMediaRule).cssRules) {
        return collect((rule as CSSMediaRule).cssRules, (rule as CSSMediaRule).media.mediaText);
      }
      return (rule as CSSStyleRule).selectorText ? [{ rule: rule as CSSStyleRule, media }] : [];
    });

  return Array.from(document.styleSheets).flatMap((sheet) => collect(sheet.cssRules));
};

const OUTLINE_LOOK: Partial<IReqoreTheme> = {
  intents: { danger: '#a82a2a' } as IReqoreTheme['intents'],
  buttons: { intentLook: { danger: 'outline' } },
};

describe('the CSS a button and a tag are drawn with', () => {
  test('puts every :hover rule inside the hover query, and keeps :active outside it', () => {
    render(
      <ReqoreUIProvider theme={OUTLINE_LOOK}>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreButton>Run</ReqoreButton>
            <ReqoreButton minimal flat>
              Clear selection
            </ReqoreButton>
            <ReqoreButton active>Chosen</ReqoreButton>
            <ReqoreButton intent='danger'>Delete</ReqoreButton>
            <ReqoreButton intent='danger' icon='DeleteBinLine' />
            <ReqoreTag label='Failing' onClick={() => undefined} />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const rules = styleRules();
    const hover = rules.filter(({ rule }) => rule.selectorText.includes(':hover'));
    const active = rules.filter(
      ({ rule }) => rule.selectorText.includes(':active') && !rule.selectorText.includes(':hover')
    );

    // The button's own ring and fill under the pointer, and its pressed look, are both there.
    expect(hover.some(({ rule }) => rule.style.getPropertyValue('outline').includes('solid'))).toBe(
      true
    );
    expect(active.some(({ rule }) => rule.style.getPropertyValue('outline').includes('solid'))).toBe(
      true
    );

    // the CSSOM writes a query without its spaces: `(hover:hover)`
    const unspaced = (query?: string) => query?.replace(/\s+/g, '');
    const HOVER_QUERIES = [reqoreMedia.hover, reqoreMedia.hoverCapable].map(unspaced);
    expect(
      hover
        .filter(({ media }) => !HOVER_QUERIES.includes(unspaced(media)))
        .map(({ rule, media }) => `${media ?? 'no query'}: ${rule.selectorText}`)
    ).toEqual([]);
    expect(
      active
        .filter(({ media }) => media !== undefined)
        .map(({ rule, media }) => `${media}: ${rule.selectorText}`)
    ).toEqual([]);
  });
});
