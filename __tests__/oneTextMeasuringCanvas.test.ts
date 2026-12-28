// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTextMeasuringContext } from '../src/helpers/measureText';

// Convention gate: text is measured on one canvas, the one `getTextMeasuringContext`
// (`src/helpers/measureText.ts`) keeps.
//
// A table's row actions, a table's headers, a panel's title, a fitted label and a strip of
// figures each made a canvas of their own, each cached its own way, and one decided by the
// browser's name whether a canvas could be had. Allocating a canvas is the expensive part of a
// measurement; one is enough for every component, as each sets its font before it measures.

const SRC = join(process.cwd(), 'src');
const MEASURE_HELPER = join(SRC, 'helpers', 'measureText.ts');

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

/** The source without its comments, which may name a canvas to explain it. */
const withoutComments = (source: string) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/.*$/gm, '$1');

/** A canvas made in code. */
const MAKES_A_CANVAS = /createElement\(\s*['"`]canvas['"`]\s*\)|new\s+OffscreenCanvas\b/;

/** The lines of a source that make a canvas. */
const canvasesMade = (source: string) =>
  withoutComments(source)
    .split('\n')
    .flatMap((line, index) => (MAKES_A_CANVAS.test(line) ? [index + 1] : []));

describe('Text is measured on one canvas', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('no component makes a canvas of its own', () => {
    const offenders = walk(SRC)
      .filter((file) => file !== MEASURE_HELPER)
      .flatMap((file) =>
        canvasesMade(readFileSync(file, 'utf8')).map(
          (line) => `${relative(process.cwd(), file)}:${line}`
        )
      );

    expect(offenders).toEqual([]);
  });

  it('finds a canvas made in code, and not one named in a comment', () => {
    expect(canvasesMade("const c = document.createElement('canvas');")).toEqual([1]);
    expect(canvasesMade('const c = new OffscreenCanvas(1, 1);')).toEqual([1]);
    expect(canvasesMade("// a canvas: document.createElement('canvas')")).toEqual([]);
    expect(canvasesMade("/* document.createElement('canvas') */")).toEqual([]);
  });

  it('gives every caller the same canvas', () => {
    // the first measurement makes the canvas; none after it does
    getTextMeasuringContext();
    const contexts: HTMLCanvasElement[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
      this: HTMLCanvasElement
    ) {
      contexts.push(this);

      return {} as unknown as CanvasRenderingContext2D;
    });
    const made = vi.spyOn(document, 'createElement');

    getTextMeasuringContext();
    getTextMeasuringContext();

    expect(contexts).toHaveLength(2);
    expect(contexts[0]).toBe(contexts[1]);
    expect(made.mock.calls.filter(([tag]) => tag === 'canvas')).toHaveLength(0);
  });

  it('gives nothing where the canvas has no context, and the caller draws its text as it is', () => {
    expect(getTextMeasuringContext()).toBeNull();
  });
});
