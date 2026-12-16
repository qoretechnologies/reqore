// Copyright 2026 Qore Technologies, s.r.o.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Convention gate: a story loads no picture from the network.
//
// A story that points at a remote image draws a broken-image icon whenever the capture
// cannot reach it, and that reads as a change to the component in the visual review; the
// examples also showed a real person's photo and a real company's logo in a public library.
// The stories and their mock data use the pictures drawn in `src/stories/utils/images.ts`
// instead (`STORY_PORTRAIT`, `STORY_LOGO`).
//
// Read: every file under `src/stories` and `src/mock`. Caught: a remote URL given to a
// picture (`image`, `iconImage`, `avatar`, `src`, …, as a prop or a key), a URL that is an
// image file or on a photo host wherever it is written, and a CSS `url()` to the network.
// A link (`href`) and data that is only printed (a JSON `picture` field shown as text) pass.

const ROOTS = [join(process.cwd(), 'src', 'stories'), join(process.cwd(), 'src', 'mock')];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      out.push(...walk(p));
    } else if (/\.(tsx?|jsx?|json|mdx?)$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

const REMOTE = String.raw`(?:https?:)?\/\/`;

/** A remote URL handed to something that draws it: `image='https://…'`, `avatar:\n 'https://…'`. */
const PICTURE_GIVEN_A_URL = new RegExp(
  String.raw`\b(image|iconImage|avatar|src|srcSet|poster|backgroundImage|imageUrl|logo|thumbnail)\s*[:=]\s*\{?\s*['"\`]${REMOTE}`,
  'g'
);

/** A URL that is a picture wherever it is written: an image file, or a photo or avatar host. */
const IMAGE_URL = new RegExp(
  String.raw`https?:\/\/(?:[^\s'"\`)]+\.(?:png|jpe?g|gif|webp|avif|ico|bmp)(?=[?#'"\`)\s])|(?:[\w-]+\.)*(?:githubusercontent\.com|googleusercontent\.com|unsplash\.com|gravatar\.com|pravatar\.cc|picsum\.photos|placekitten\.com|randomuser\.me)\/)`,
  'gi'
);

/** A stylesheet's picture from the network: `url(https://…)`. */
const CSS_URL = new RegExp(String.raw`url\(\s*['"]?${REMOTE}`, 'g');

const PATTERNS = [PICTURE_GIVEN_A_URL, IMAGE_URL, CSS_URL];

const lineOf = (text: string, index: number) => text.slice(0, index).split('\n').length;

/** Every remote picture in `text`, as `line: what matched`. */
const remotePictures = (text: string) =>
  PATTERNS.flatMap((pattern) =>
    [...text.matchAll(pattern)].map(
      (match) => `${lineOf(text, match.index ?? 0)}: ${match[0].replace(/\s+/g, ' ')}`
    )
  );

describe('A story loads no picture from the network', () => {
  test('the patterns catch a remote picture and pass a link or printed data', () => {
    expect(remotePictures(`image='https://avatars.githubusercontent.com/u/1?s=400'`)).toHaveLength(2);
    expect(remotePictures(`avatar:\n      'https://images.unsplash.com/photo-1?w=128'`)).toHaveLength(2);
    expect(remotePictures(`iconImage: 'https://example.com/img/social.png',`)).toHaveLength(2);
    expect(remotePictures(`leftIconProps={{ image: "//cdn.example.com/a" }}`)).toHaveLength(1);
    expect(remotePictures('background: url("https://example.com/bg")')).toHaveLength(1);

    expect(remotePictures(`href: 'https://example.com/docs'`)).toEqual([]);
    expect(remotePictures(`"picture": "http://placehold.it/32x32",`)).toEqual([]);
    expect(remotePictures(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`)).toEqual([]);
    expect(remotePictures('image={STORY_PORTRAIT}')).toEqual([]);
  });

  test('the scan reads the stories, their mock data and the drawn pictures', () => {
    const files = ROOTS.flatMap(walk).map((file) => relative(process.cwd(), file));
    expect(files).toContain(join('src', 'stories', 'utils', 'images.ts'));
    expect(files).toContain(join('src', 'mock', 'breadcrumbs.ts'));
    expect(files.filter((file) => file.endsWith('.stories.tsx')).length).toBeGreaterThan(50);
  });

  test('no story or mock data points a picture at the network', () => {
    const found = ROOTS.flatMap(walk).flatMap((file) =>
      remotePictures(readFileSync(file, 'utf8')).map(
        (where) => `${relative(process.cwd(), file)}:${where}`
      )
    );

    expect(found).toEqual([]);
  });
});
