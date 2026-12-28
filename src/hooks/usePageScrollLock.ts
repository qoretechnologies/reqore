import { useLayoutEffect } from 'react';

/** How many open dialogs hold the page still, and what the page said before the first did. */
let holders = 0;
let before: { html: string; body: string; gutter: string } | undefined;

/** An element's computed overflow; one that reports none (a document with no layout) is visible. */
const overflowOf = (element: HTMLElement) => getComputedStyle(element).overflow || 'visible';

const hold = () => {
  holders += 1;
  if (holders > 1) return;
  const { documentElement: html, body } = document;
  before = {
    html: html.style.overflow,
    body: body.style.overflow,
    gutter: html.style.scrollbarGutter,
  };
  // A scrollbar that takes room keeps it, so the page does not move sideways as it goes
  const scrollbarTakesRoom = window.innerWidth > html.clientWidth;
  /* While html's own overflow is visible, body's is the page's: body is no box that scrolls, and
     stays one that does not (a body of the screen's height given hidden would clip the page to it,
     and the page would jump to its top). Otherwise body scrolls inside itself and is held too. */
  const bodyIsThePages = overflowOf(html) === 'visible';
  const bodyScrolls = !bodyIsThePages && overflowOf(body) !== 'visible';
  html.style.overflow = 'hidden';
  if (bodyIsThePages) body.style.overflow = 'visible';
  else if (bodyScrolls) body.style.overflow = 'hidden';
  if (scrollbarTakesRoom) html.style.scrollbarGutter = 'stable';
};

const release = () => {
  if (holders === 0) return;
  holders -= 1;
  if (holders > 0 || !before) return;
  const { documentElement: html, body } = document;
  html.style.overflow = before.html;
  body.style.overflow = before.body;
  html.style.scrollbarGutter = before.gutter;
  before = undefined;
};

/**
 * Holds the page still while `active`, so a wheel or a swipe over an open dialog scrolls the
 * dialog, never the page under it: `overflow: hidden` on `html`, and on `body` where the page
 * scrolls inside it. The page keeps where it was scrolled to. Counted: the page moves
 * again when the last dialog holding it lets go, and takes back what its `html` and `body` said
 * before. A scrollbar that takes room keeps its gutter while the page is held, so nothing on it
 * moves sideways. Applied before paint.
 */
export const usePageScrollLock = (active: boolean) => {
  useLayoutEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;
    hold();
    return release;
  }, [active]);
};
