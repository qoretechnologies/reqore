// Copyright 2026 Qore Technologies, s.r.o.

/*
 * The pictures the stories show, drawn in the source so they load without a network. A story that
 * points at a remote image renders a broken-image icon whenever the capture cannot reach it, which
 * reads as a change to the component, and a real person's photo or a real company's logo does not
 * belong in a public library's examples. `__tests__/storiesLoadNoImages.test.ts` keeps it that way.
 */

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`
  )}`;

/** A drawn portrait, for a story that shows a person's picture. */
export const STORY_PORTRAIT = svg(
  `<rect width="64" height="64" fill="#d9a46b"/>
    <circle cx="32" cy="26" r="12" fill="#5b3a29"/>
    <ellipse cx="32" cy="58" rx="22" ry="16" fill="#2f5d7c"/>`
);

/** A drawn logo, for a story that shows the picture of a product, a service or an organisation. */
export const STORY_LOGO = svg(
  `<rect width="64" height="64" rx="14" fill="#2f5d7c"/>
    <path d="M16 44 L32 18 L48 44 Z" fill="#d9a46b"/>
    <circle cx="32" cy="36" r="5" fill="#2f5d7c"/>`
);
