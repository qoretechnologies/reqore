@~/Projects/instruction-files/CLAUDE.md
@~/Projects/instruction-files/stacks/frontend/FRONTEND.md

# ReQore — Claude entry point

## Shared Qore rules (READ FIRST)

The imports above load the organization-wide baseline and the frontend rules. They cover git safety, commit conventions, CI monitoring, audits, component selection, Storybook, visual review and story descriptions. Read the brand guide linked by the frontend rules before building any visual surface.

If the imports are unavailable, check the repository's gitignored `.instruction-files-path` for the shared checkout. Otherwise locate the checkout under your project roots and cache its absolute path in that file. Load the two imported files from that checkout and the linked brand guide for UI work. If the repository is unavailable, stop and ask the maintainer to provide the shared checkout before frontend work.

# ReQore — project-specific rules

ReQore is a **themeable React component library**. It provides
40+ UI components (Button, Table, Modal, Drawer, etc.) sharing one design system with
consistent theming, sizing, and effect systems. **reqore is the UI primitive library
itself** — rules here are about how to build and publish reqore's own components.

## Key Facts

- **Framework:** React 18 + TypeScript (strict mode)
- **Build:** TypeScript compilation to `/dist`, exports both `.js` and `.d.ts`
- **Styling:** styled-components with theme-driven values (no CSS modules)
- **State:** zustand + React Context (use-context-selector)
- **Testing:** Jest + React Testing Library (tests in `__tests__/`)
- **Docs:** Storybook (dev stories in `src/stories/`) + Docusaurus (docs site)
- **Priority:** user experience and performance first; complexity/tech debt secondary.

## Perf conventions that OVERRIDE the frontend default

Reqore is a hot-path primitive library, so it inverts the general
"don't memoize by default" guidance:

- Always wrap components in `memo()` unless there's a specific reason not to.
- Always wrap callbacks in `useCallback()` unless there's a specific reason not to.
- Always memoize computed values in `useMemo()` unless there's a specific reason not to.

## Architecture Essentials

### Component Structure
- **Folder:** `src/components/{ComponentName}/` contains only `index.tsx` (and
  occasionally `backdrop.tsx` for overlay components).
- **Pattern:** each component is a `memo()`-wrapped functional component with TS interfaces.
- **Exports:** named exports (e.g. `export const ReqoreButton`); re-exported in `src/index.tsx`.

### Theme System (`src/constants/theme.ts` + hooks)
- **Global theming:** `useReqoreTheme()` provides `IReqoreTheme` (colors, text, main
  background, intents).
- **Dynamic theming:** components read theme via hooks, enabling runtime switching.
- **Intents:** type-safe intent system (`'primary' | 'secondary' | 'success' | 'danger'`)
  maps to theme colors.
- **Custom themes:** merge with `DEFAULT_THEME`; see `ThemeProvider.tsx`.
- **Custom theme inheritance:** components inherit `customTheme` from ancestors via
  `CustomThemeContext`. `useReqoreTheme()` checks this context when no explicit
  `customTheme` prop is passed. Opt out with `inheritCustomTheme={false}` (on components
  extending `IWithReqoreCustomTheme`). Components that wrap children and set a custom theme
  must pass `customTheme` to `ReqoreThemeProvider` so descendants can inherit it.

### Sizing System (`src/constants/sizes.ts`)
- **Size types:** `'micro' | 'tiny' | 'small' | 'normal' | 'big' | 'huge' | 'massive'`.
- **Pattern:** maps like `SIZE_TO_PX`, `SIZE_TO_NUMBER`, `CONTROL_TEXT_FROM_SIZE` convert
  size enums to pixel/CSS values.
- **Usage:** most interactive components accept `size?: TSizes`; pass through to nested
  styled components.

### Effect System (`src/components/Effect/`)
- **Purpose:** gradient, blur, shadow effects applied via `StyledTextEffect`.
- **Props:** `IWithReqoreEffect` mixin (gradient, blur, shadow, opacity).
- **Color types:** `TReqoreHexColor`, `TReqoreRgbaColor`, `TReqoreMultiTypeColor`.

### Global Context (`src/context/ReqoreContext.tsx` + `ReqoreProvider.tsx`)
- **Manages:** modals, notifications, z-index stack, mobile breakpoints, animations toggle,
  tooltips.
- **Methods:** `addModal()`, `removeModal()`, `addNotification()`, `confirmAction()`.
- **Mobile detection:** `isMobile`, `isTablet`, `isMobileOrTablet` from `useMedia()`.
- **ESC handling:** modals/popovers close on ESC via `escClosableModals` stack;
  `closeModalsOnEscPress` toggle.

## Development Workflows

### Quick Start
```bash
yarn install
yarn storybook          # Dev mode on http://localhost:6007
yarn docs:dev           # Docusaurus dev server
yarn test:watch         # Jest watch mode
yarn lint               # ESLint check
yarn build              # TypeScript compilation
```

### Pre-commit Checks
- `yarn precheck` runs: lint → test → build (production).
- `pre-push` hook enforces the same checks before push (see `package.json`).
- Line length: 100 characters (enforced by eslint).

### What reqore's `/audit` uniquely catches
(The general "run `/audit` before every commit/push, show the report, pause for
fix-or-waive" flow is the frontend baseline — this is what reqore's audit adds on top.)
- Standard prop contract declared but never wired (the headline bug — `intent` extended on
  the interface but never read, so `intent='danger'` paints nothing).
- One-off raw HTML or styled wrappers where a Reqore primitive fits.
- Matrix stories (`Sizes`, `Intents`, …) rendering identical-looking rows because the prop
  isn't wired OR the matrix isn't constrained on a wide viewport.
- Test coverage gaps against the standard prop matrix.
- Helper duplication vs `src/helpers/`.
- Appendix A drift vs `.tasks/NEW_COMPONENT.md`.

### Version bumps (required on every PR)

Every PR to `develop` MUST bump `package.json`'s `version` field before it merges. This is
load-bearing: the release job of `.github/workflows/publish.yml` runs on every push to `develop`
and publishes to NPM using whatever version is in `package.json` at push time. If two PRs merge
back-to-back without bumps, the second silently no-ops or fails (NPM refuses to re-publish
an existing version).

**Bump size rules:**
- **New component** (a whole new `Reqore{Name}` in `src/components/` exported from
  `src/index.tsx`) → minor: `0.70.6` → `0.71.0`
- **New prop on an existing component, bug fix, refactor, test-only, story-only** →
  patch: `0.70.6` → `0.70.7`
- **Breaking change** (removed export, changed default behaviour, renamed prop without
  alias) → major: `0.70.6` → `1.0.0` — coordinate with the maintainer first; Reqore stays
  0.x until 1.0 is intentional.

**How to bump:**
1. Edit `package.json` directly (`"version": "0.70.7"`) as part of the same PR. Don't leave
   it for a post-merge follow-up — the workflow can't wait for a second push.
2. Commit it in a dedicated `chore(release): bump version to X.Y.Z` commit OR fold the line
   into the feature commit; both are fine.
3. If another PR bumps to the same version before yours merges, rebase and bump again — the
   version in `develop` on merge must be strictly greater than the previous merged version.

**Where to look if unsure:** `git log --oneline -20 -- package.json`.

**Once per PR, not per commit.** The rule is about the version at MERGE TIME, not per push
to the PR branch. `publish.yml`'s release job fires on push to `develop`, so intermediate versions
on a feature branch never publish. Bump ONCE — at the first commit of the PR or when
opening it — and then LEAVE `package.json` alone through follow-up commits (visual feedback
fixes, review responses, iteration on the same branch). Re-bump ONLY when both of these
are true:

- `develop` moved during your PR (`git fetch origin && git log HEAD..origin/develop --oneline` is non-empty)
- Your current branch version is now taken on npm
  (`npm view @qoretechnologies/reqore@$(jq -r .version package.json)` resolves — either
  because a parallel PR shipped the same version, or because the maintainer cut a release
  onto that number)

If either check comes back empty, keep the current version. Bumping "just in case" on
every follow-up commit inflates the version history (a single iterative PR ending up as
`0.72.5` instead of the correct `0.72.0`) without any release-mechanics benefit — every
intermediate `0.72.1-0.72.4` was only ever a git tag on a feature branch, never a
release on npm.

**How it publishes.** One workflow, `.github/workflows/publish.yml`, does both publishes: the release on a push to
`develop` (`beta` dist-tag) and a PR's prerelease (`pr` dist-tag). It holds no npm token: npm's trusted publishing
trades the run's GitHub OIDC token for a one-publish token, and npm trusts one workflow file per package, so both
publishes stay in that one file and it keeps its name (renaming it stops publishing until the package's trusted
publisher on npmjs.com names the new file). What the package ships is `package.json`'s `files` allowlist (`dist`,
the `testing` stub, README, LICENSE): nothing else in the checkout reaches npm.

**What happens after the publish.** `publish.yml`'s release job ends by telling the configured consumers about the version with a `library-release` dispatch. Each
answers with a `deps/reqore` PR that takes it, merges itself when its CI is green and visual review found no snapshot change, and comments the outcome on the PR behind the release. A consumer
PR that stays open is a visual change in this release that someone has to review there.
The dispatch needs the release app ID and private key configured for the workflow; when it fails the release is still fine, and the consumer's
workflow can be run by hand.

### Testing Patterns
- **Setup:** `__tests__/setup.js` disables console debug/info/error.
- **Wrapper:** always wrap tests with
  `<ReqoreUIProvider><ReqoreLayoutContent><ReqoreContent>...</ReqoreContent></ReqoreLayoutContent></ReqoreUIProvider>`.
- **Selectors:** use CSS classes like `.reqore-button`, `.reqore-icon` (added via
  `className` prop).
- **Example:** see `__tests__/button.test.tsx`.

### Storybook Stories
- **Location:** `src/stories/` (e.g. `Collection.stories.tsx`).
- **Pattern:** ArgTypes for props, canvas controls, visual testing via Chromatic.
- **Command:** `yarn build-storybook` builds the static site.
- **Parse a story file right after editing it:** `yarn stories:parse <files>` (no files: every story
  file changed against HEAD) runs Storybook's own indexer (`scripts/parse-stories.mjs`) in about a
  second and names the line it cannot read. Run it before anything else: a story run, a capture, a
  commit. A story file Storybook cannot index fails the whole index of a running Storybook the moment
  it is saved, and every story run fails before its first story (as unescaped quotes in a story
  description once did). Gate: `__tests__/storyFilesAreIndexable.test.ts`. Mind the quotes in a story's
  description, and give a subagent that edits story files the same instruction.
- **Touch stories:** a story whose play calls `withTouchScreen` (`src/stories/utils/touchScreen.ts`)
  carries `tags: ['touch']`. `yarn test:stories` runs those stories in their own Vitest project
  (`storybook-touch`), whose browser context is a phone from the start (Playwright's `isMobile` and
  `hasTouch`, 390×844), and before the others; an untagged one fails with the reason. Never turn
  Chromium's touch emulation on or off over the DevTools protocol: turning it off leaves the page
  with the machine's hover and pointer, not the mouse Playwright launched it with, and a Linux CI
  runner has none, so every later story in the page finds `(hover: none)` (it never shows on a Mac,
  which always reports a mouse). `.storybook/vitest.setup.ts` checks every story's browser is its
  project's: `(hover: hover) and (pointer: fine)`, or on the phone `(hover: none) and (pointer: coarse)`.
- **Scrollbar stories:** Playwright launches Chromium with `--hide-scrollbars`, so in the
  `storybook`, `storybook-touch` and `storybook-posix-locale` projects a scrollbar takes no room. A
  story tagged `scrollbars` runs a second time in the `storybook-scrollbars` project, a desktop
  browser that draws its scrollbars. On Linux (the CI runner) they are classic 15px scrollbars that
  take room from what they scroll, as on Windows and on a Mac set to always show them. Tag a story
  `scrollbars` when what its play checks depends on that room: a box sized to its content, a
  measurement taken while the content overflows, or a width a scrollbar would narrow (`Form/TextArea
  · Scaled To Its Text …`). A touch story is not tagged, because a phone draws its scrollbars over
  the content. Write the tag in the story file, as `touch` is written: the projects read it from the
  source. The project takes no screenshots; the frames stay the desktop
  project's. `.storybook/vitest.setup.ts` checks that scrollbars take no room in the other projects,
  and that on Linux they do in this one. On a Mac that shows scrollbars only while scrolling they
  take no room, so this project checks nothing there: run it on Linux (CI, or the Playwright image
  in a container) to see it fail.
- **POSIX-locale stories:** a Chromium that takes its language from the POSIX locale (`LC_ALL`, then
  `LANG`: C, C.UTF-8, POSIX, or none, as in most Linux containers) reports `navigator.language` as
  `en-US@posix`, which is no BCP 47 tag, and `Intl` throws on it. Not every build takes it from the
  platform: the arm64 Linux one does, but the amd64 Linux one the CI runs reports `en-US` whatever
  the locale or `--lang` says, as a Mac's takes the system's. So the other story projects never see
  it, and a story tagged `posix-locale` runs a second time in the `storybook-posix-locale` project,
  whose browser context is given that language itself (Playwright's `locale: 'en-US@posix'`,
  `POSIX_LANGUAGE`): Chromium then reports it as it is, and Intl's default locale follows, on every
  platform. Tag a story `posix-locale` when what it draws hands the browser's language (or a locale
  a host passes) to `Intl` or a date library, as `ReqoreDatePicker` does (its stories are tagged in
  their meta). Pass a locale on through `resolveLocale` / `toLanguageTag` (`src/helpers/locale.ts`),
  never raw. A touch story is not run there. Write the tag in the story file, as `touch` is written:
  the projects read it from the source. The project takes no screenshots.
  `.storybook/vitest.setup.ts` checks that its browser reports `en-US@posix`, on every platform.
- **East-of-UTC stories:** the CI runs in UTC, where a local midnight is the same day in UTC, so a date
  sent through UTC (an instant written as ISO) looks right there and moves to the day before for anyone east
  of Greenwich. A story tagged `east-of-utc` runs a second time in the `storybook-east-of-utc` project, a
  desktop whose browser is in `Pacific/Auckland` (`EAST_OF_UTC_ZONE`, `src/stories/utils/eastOfUtc.mts`,
  given through Playwright's `timezoneId`). Tag a story `east-of-utc` when what it draws or gives back depends
  on the browser's zone: a date read or written as a day (`ReqoreDatePicker plainDate`). Write the tag in the
  story file, as `touch` is written. The project takes no screenshots; `.storybook/vitest.setup.ts` checks its
  browser is in that zone. In a unit test, set Node's zone too (`process.env.TZ`) when you set
  `@internationalized/date`'s (`setLocalTimeZone`): it reads the offset of the zone it calls local from
  Node's `Date`, so a zone set for it alone keeps the machine's offset.
- **A measurement settles:** an effect that measures the layout and sets state from it must
  reach a state it leaves alone. A choice it makes from a measurement (a title taking its own
  line, a fold) must not be undone by the very measurement it changes, or the two take turns for
  ever: under the play's `act` that is a synchronous loop, and the run hangs on the file rather
  than failing. Gate it with a React `Profiler` whose `onRender` counts the commits and throws
  past a bound, which ends the loop as a failure (`Layout/Panel · A Title Settles When Its Box
  Follows Its Text`).
- **No layout change inside a ResizeObserver callback:** a story fails when the browser reports
  "ResizeObserver loop completed with undelivered notifications" (`.storybook/vitest.setup.ts`). It
  means a resize callback changed the layout it observes in the same frame, often by setting state
  synchronously (react-popper's `forceUpdate` renders with `flushSync`). Defer that change to the next
  frame (`requestAnimationFrame`, once per frame), or measure without changing the layout.

### Verifying a visual fix locally with the snapshot runner — reqore mechanics

(The principle — capture the story locally and Read the PNG before claiming a flagged
snapshot is fixed — is the frontend baseline. These are reqore's specific mechanics and
guardrails.)

Capture one story file without uploading anything:
```bash
yarn test:stories src/stories/Tabs/Tabs.stories.tsx > /tmp/story-capture.log 2>&1
```
Then `Read` the PNG under `qlip/screenshots/<timestamp>/stories/auto/<Story__Id>.png`.
To prove the fix moved the pixels, compare the `md5` of that PNG against the same story in
the previous capture directory — identical hashes mean the render did not change.

**Guardrails:**
- **NEVER set the upload token locally.** `vitest.config.mts` uploads the captures only
  when that token is present, and CI supplies it from the repo secret in
  `.github/workflows/tests.yml`. With it set, **every** `yarn test:stories` publishes a
  build the whole team then sees in review (the token was hardcoded here until July 2026 and
  local runs posted four unwanted builds in one session).
- **Check for the upload line.** qlip prints
  `[qlip] uploaded build <id> … → <server-url>` when it publishes. If a
  local run prints that, the gate is broken — stop and fix it before continuing.
- **NEVER run `yarn vitest run` with no `--project`** — it includes the storybook project
  and captures the whole ~870-snapshot suite (and uploads it if the gate is broken). Use
  `yarn test` (`--project unit`) for unit tests; one story file at a time for stories.
- **Delete the previous capture directory BEFORE re-capturing.** The runner names files
  `<StoryId>.png`; a renamed/deleted/skipped story leaves its old PNG behind and will
  mislead you into reviewing a render that is no longer produced.

## Code Patterns & Conventions

### Component Prop Interfaces
- **Extend mixins:** `IWithReqoreSize`, `IWithReqoreEffect`, `IWithReqoreLoading`,
  `IWithReqoreReadOnly`, `IWithReqoreCustomTheme`.
- **Naming:** props interface is `IReqore{ComponentName}Props`; style interface is
  `IReqore{ComponentName}Style`.
- **Optional theme:** style interfaces accept `theme: IReqoreTheme` for styled-components access.
- **Readonly context:** use the `readonly` keyword on context properties (immutability).

### Styled Components Pattern
```tsx
const StyledButton = styled.button<IReqoreButtonStyle>`
  background: ${({ theme, intent }) => theme.intents?.[intent]?.color};
  color: ${({ theme }) => getReadableColor(theme)};
  ${({ disabled }) =>
    disabled &&
    css`
      opacity: 0.5;
    `}
`;
```

### Hooks Usage
- **Theme:** `useReqoreTheme(element?, customTheme?, intent?, intentsKey?, inheritCustomTheme?)`
  returns `IReqoreTheme`. Pass `customTheme` and `inheritCustomTheme` from props to support
  custom theme inheritance.
- **Context props:** `useReqoreProperty('propertyName')` (avoids consuming the whole context).
- **Local refs:** `useCombinedRefs()` for forwarding + internal refs; `useOutsideClick()`
  for popover clicks.
- **Auto-focus:** `useAutoFocus()` for modal/drawer focus management.

### Default copy
- A default label, tooltip, empty state or error message says what the reader wants, never what
  the code does: "Hide", "Show all", "Try again", "Nothing to show". No panel, drawer, row,
  component, collapse / expand, rendering or "the rest of the…" in it.
- `__tests__/defaultCopySaysWhatTheReaderWants.test.ts` reads every default written as
  `…Label`, `…Message`, `…Tooltip`, `…Text`, `…Title` or `…Placeholder` in `src/` (stories and
  mock data left out) and fails on those words.

### Public text
- Reqore is public and open source: its sources, stories, tests, docs, `COMPONENTS.md`, these agent rules
  (`.claude/`), PR descriptions and commit messages name nothing of the private world it is built in. No app,
  tool or screen of ours that uses or builds it, no private issue or PR, no person or persona, no review, board,
  queue or decision id, no internal document, chat or host. Say what a component does and why, in words anyone
  can read ("a 218px dashboard tile", "a host app that fails its stories on a React warning"); a public
  `reqore#…` issue may be named.
- `__tests__/publicText.test.ts` checks every file in the checkout, untracked and ignored ones included
  (`.git`, `node_modules` and `dist` left out), against a vocabulary kept as fingerprints
  (`scripts/publicTextGate.mjs`, `scripts/publicTextVocabulary.mjs`). Run `node scripts/publicTextGate.mjs <files>`
  to see what a file still names, by line and kind. Lowercase config keys such as `parameters.qlip` are code and
  stay allowed.
- Commit messages are checked too: the pre-push hook runs `yarn check:outgoing-messages` on the commits you are
  about to push, and pull-request CI checks every commit the PR proposes.
- In `.claude/` the gate allows only the two imports at the top and `.instruction-files-path`, because the
  bootstrap above has to say where the shared rules live. A rule here that needs an internal name says what and
  why generically.

### Color Helpers (`src/helpers/colors.ts`)
- **Text contrast:** `getReadableColor(theme)` returns light or dark based on `theme.main`.
- **Gradients:** `getGradientMix()` blends multiple colors for effect gradients.
- **Hex↔RGBA:** `hexAToRGBA()`, `getRGBAFromHex()`.
- **Lightness:** `changeLightness()`, `changeDarkness()` for theme-aware adjustments.

### Animation Config
- **Spring:** `SPRING_CONFIG` for bounce/smooth animations (via `@react-spring/web`).
- **Disabled:** `SPRING_CONFIG_NO_ANIMATIONS` when `animations.buttons: false`.
- **Usage:** wrap animated components with `<animated>` from react-spring.

## Key Integration Points

### Modal & Notification Flow
1. **Add modal:** `context.addModal(modalElement, id?)` returns modal ID.
2. **Close:** `context.removeModal(id)` + optional confirmation dialog.
3. **Notifications:** `context.addNotification({...})` queues a toast; auto-removes after `duration`.
4. **Portal:** modals/notifications render via `customPortalId` or default DOM portal.

### Responsive Breakpoints
- **Window size classes** are Material 3's: `compact` below 600px (`isMobile`),
  `medium` 600–839 and `expanded` 840–1199 (`isTablet`), `large` 1200–1599, `extraLarge` from 1600.
  The provider's `windowSizeClass` names the class; `isMobileOrTablet` is below 1200px.
- **One source:** `src/constants/breakpoints.ts` (`REQORE_BREAKPOINTS`, `reqoreMedia`,
  `getReqoreWindowSizeClass`), exported. Never write a window width in a component; a component's own
  box keeps its container rule (`NARROW_CONTAINER_BREAKPOINT_PX` 480, `SEVERITY_ROW_NARROW_BREAKPOINT_PX`
  640, `DRAWER_SHEET_BREAKPOINT` 900).
- **Usage:** conditional rendering; affects dropdown/menu positioning.

### Icon System (`src/types/icons.ts`)
- **Type:** `IReqoreIconName` (string literal of all icon names).
- **Render:** `<ReqoreIcon name="iconNameHere" />` or component prop `icon="iconNameHere"`.
- **Sizing:** icon size auto-scales with component size via `ICON_FROM_SIZE`.

### Collections & Paging
- **Collection:** renders arrays with optional sorting/filtering; used in Table, MultiSelect.
- **Paging:** `useReqorePaging()` handles offset/limit; `<ReqorePaging>` for controls.
- **Pattern:** see `src/components/Collection/` and `src/containers/Paging.tsx`.

## Common Pitfalls & Solutions

| Issue | Solution |
| --- | --- |
| Styled component props not typed | Add `<IComponentStyle>` generic; ensure mixin interfaces extend properly |
| Theme not applying | Verify `ReqoreUIProvider` wraps the tree; check `useReqoreTheme()` call |
| ESC key ignored in modal | Ensure `closeModalsOnEscPress: true`; modal must be in `escClosableModals` stack |
| Icon not rendering | Verify icon name in `IReqoreIconName`; check icon imports in `Icon/` |
| Tests fail with "React is not defined" | Verify `setup.js` is loaded; `jsx: "react-jsx"` in tsconfig.json |
| Animation janky on slow devices | Offer `animations.buttons: false`; use `SPRING_CONFIG_NO_ANIMATIONS` |

## File Reference

| Path | Purpose |
| --- | --- |
| `src/index.tsx` | Main export barrel; re-exports all public components |
| `src/constants/` | Global enums, size maps, theme defaults, animation configs |
| `src/helpers/` | Color math, utility functions (no React) |
| `src/hooks/` | Custom React hooks (theme, context, DOM utilities) |
| `src/containers/` | Provider components (ReqoreProvider, ThemeProvider, UIProvider) |
| `src/context/` | Context definitions (ReqoreContext, ThemeContext) |
| `src/types/` | Global TypeScript interfaces (icons, global prop mixins) |
| `__tests__/` | Jest tests; mirrors `src/` structure |
| `src/stories/` | Storybook stories for visual development |

## When Adding New Components
1. **Create folder:** `src/components/{ComponentName}/index.tsx`.
2. **Define interfaces:** `IReqore{ComponentName}Props` + `IReqore{ComponentName}Style`.
3. **Use mixins:** extend `IWithReqoreEffect`, `IWithReqoreSize`, `IWithReqoreCustomTheme` as needed.
4. **Apply theme:** `useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme)`
   — destructure both `customTheme` and `inheritCustomTheme` from props.
5. **Propagate theme to children:** if wrapping children with `ReqoreThemeProvider`, pass
   both the resolved `theme` and raw `customTheme` prop so descendants inherit via
   `CustomThemeContext`.
6. **Export:** add named export to `src/index.tsx`.
7. **Test:** add `__tests__/{ComponentName}.test.tsx` with the UIProvider wrapper.
8. **Story:** create `src/stories/{ComponentName}.stories.tsx` with argTypes.
   (Also follow `.tasks/NEW_COMPONENT.md` — Appendix A is what `/audit` checks against.)

## Documentation
- **Storybook:** `yarn storybook` for the interactive playground.
- **Docusaurus:** `yarn docs:dev` for user guides + API docs.
- **TypeDoc:** `yarn docs:api` generates API reference from JSDoc comments.
- **Inline:** JSDoc comments on public props/methods for editor tooltips.

## Learned rules

- **2026-12-15 — A list a search emptied names the search in its sentence, after what it has nothing for:
  "Nothing to show for: “invoices”", then "Try another search, or fewer filters."** Why: a reviewer read the
  search on a line of its own, under a sentence that never mentioned it, as noise. How to apply: the words live in
  `src/constants/emptyState.ts` (`SEARCH_EMPTY_FOR`, `SEARCH_EMPTY_HINT`); `ReqoreTable` and `ReqoreCollection`
  both draw them, and a new searchable list draws them too. Gate: `__tests__/emptyListMessage.test.tsx`.
- **2026-12-15 — No table column is narrower than the buttons it draws.** Why: a set width was honoured below its
  header's button and its row actions, and the buttons ran past the column and out of the table. How to apply: a
  set width is the width for words (they end in an ellipsis), never for buttons, which cannot be cut:
  `floorColumnsAtTheirButtons` floors every column at one button of the table's size and a column of row actions
  at its widest row's buttons. Gate: `__tests__/tableHeaderFloor.test.ts`, the table meta's set-width check and
  `Collections/Table · Compact Centered Runtime Columns`.
- **2026-12-15 — A control drawn disabled is a disabled control, out of the tab order; an enabled one is never
  drawn dim.** Why: a disabled row's actions were dimmed with the row and out of the pointer's reach, but still a Tab
  away, and Enter ran them. How to apply: when a container is disabled, pass `disabled` to the buttons it draws
  (or make it `inert`, as `ReqoreAccordion` and `ReqoreCardStack` do), and do not dim them a second time. Gate:
  `Collections/Table · Row Actions Menu From The Keyboard`.
- **2026-12-15 — A matrix story draws every variant its description names.** Why: `Collections/Table · Sizes` said
  "every size, side by side" and drew one small table. How to apply: when a description names a scale (sizes,
  intents, looks), render one instance per step and assert that each step differs from the last.
- **2026-12-15 — What a card holds keeps room from its corner's curve across and down, in proportion to the
  corner.** Why: a fixed one-step gap (3px at a micro padding) put a card's words against its 26px curve. How to
  apply: `clearCorner`'s `setDown` keeps the content inside the curve by `CORNER_CLEARANCE_SHARE` (a quarter) of
  the corner, or the step where that is more. Gate: `src/stories/utils/cornerClearance.ts`
  (`Theme/Corner clearance`).
- **2026-12-15 — A table selects its rows with a square box.** Why: a reviewer compared a table drawing square boxes
  with tables drawing the round glyph beside it, and found the square one right for a column that builds a set of
  rows. How to apply: `ReqoreTable`'s `selectionStyle` defaults to `'checkbox'`; `'circle'` stays for a host that
  asks for it. Change the default, never a story's props, when the look is wrong in every table. Gate:
  `__tests__/table.test.tsx` (a row is selected with a square box).
- **2026-12-15 — A list a search emptied says it in one sentence on one line: "Nothing to show for: “invoices”. Try
  another search, or fewer filters.", wrapping only where the line runs out; Clear filters goes on a line of its own
  under it, a size smaller than the list's controls, a small gap away.** Why: a reviewer found the sentence and its hint
  on two lines a waste of space; only the button belongs on its own line. How to apply: a table, a key-value table and
  a collection draw it with one piece, `ReqoreSearchEmpty` (`src/components/Message/searchEmpty.tsx`); a new searchable
  list uses it too. Gate: `expectSearchEmptyOnOneLine` (`src/stories/utils/searchEmpty.ts`) in every story that empties
  a list, and `__tests__/emptyListMessage.test.tsx`.
- **2026-12-15 — A minimal tag takes its colours from the surface it sits on, never from its theme: its words are the
  words around it (`currentColor`), its wash a darkened copy of them.** Why: a badge on a white button took a dark
  theme's white wash and white words and was invisible, and a coloured minimal tag drew a light tint on light surfaces
  too. A tag's theme is the app's, what it sits on is whatever the host put it on. How to apply: colour a minimal or
  inline element from `currentColor` (`uncolouredMinimalWash`, `minimalWordsColour` in `src/components/Tag`), and make
  every container that sets `color` set the words it draws there, never its surface colour. Gate: `Form/Tag · Minimal
  Tags Read On Every Surface` and `… Light` (`expectMinimalTagsReadOnTheirSurface`: 4.5:1 for each tag's words on its
  chip, its chip apart from its surface) and `__tests__/uncolouredMinimalTagShows.test.tsx`.
- **2026-12-15 — A control group joins its flat children with no line unless it asks for `seams`; a seam it asks for is
  a shade darker than the fill.** Why: a reviewer wanted the hairline at a stack's joins to be the host's choice, off by
  default (a destructive entry and its action read as one control), and darker when drawn. How to apply: pass `seams`
  where two joined flat buttons must read as two; never draw a line between a stack's children by hand. Gate:
  `__tests__/controlGroup-stack.test.tsx` and `Form/Control Group · Stacked Flat Buttons Show The Seam`.
- **2026-12-15 — A minimal tag on a solid surface its host paints reads there: its words reach 4.5:1 on its own wash, and where the host's words do not, it takes white or black.** Why: a tag coloured from `currentColor` alone drew dark words under a darker wash on a mid-grey or an amber button (1.9:1, 4.35:1) and a link's blue in a panel title (1.4:1). How to apply: a component that paints one colour behind minimal tags provides `ReqoreSurfaceContext` (its surface and its words) around them, as `ReqoreButton` does for its badges and `ReqorePanel` for its title's, and `null` where it paints no one colour; the tag works it out in `getMinimalTagColours`. A minimal tag coloured `transparent` draws no wash. Gate: `Form/Tag · Minimal Tags Read On Every Surface` and `… Light` (muted, amber, brown, red-title and link-title surfaces) and `__tests__/minimalTagReadsOnItsSurface.test.tsx`.
- **2026-12-15 — A layout measurement is read in the box's own px, never through a transform: divide what
  `getBoundingClientRect` gives by `getLayoutScale(element)` (`src/helpers/layout.ts`) wherever it meets a padding,
  a gap, a border or a font size.** Why: a modal scales in from half its size, and a title fit that read the bar
  while it did took three lines of a bar half its width and put the close button under a two-line title for good (a
  transform ending is no resize, so nothing measured again); `clientWidth` hid it only by rounding. How to apply: a
  measuring effect in a component that can sit in a modal or a drawer takes the scale once and divides every box
  width and position by it; at rest the scale is 1 and fractions are kept. The bottom bar's least-width check
  (`getBottomActionsLeastWidth`) reads its buttons the same way. Gates: `Dialogs/Modal · A Two Line Title Keeps Its
  Close Beside It On A Phone` and `__tests__/panelBottomActionsLeastWidth.test.ts` (a bar scaling in).
- **2026-12-17 — A styled component never selects its own siblings with `& + &` or `& ~ &`.** Why: styled-components
  writes the second `&` as the component's one class, not the class of the props it was drawn with, so the rule of
  every instance on a page reaches the siblings of every other, and the instance injected last wins: two panels with
  dividers on one page took one gap. jsdom does not show it with one instance on the page. How to apply: give a child
  where it stands as a prop (`$first`, `$last`, as `ReqorePanel`'s `dividers` rows are given), or select on the
  instance's own class (`&:not(:first-child)`). Gate: `__tests__/noSiblingSelectorOfItsOwnComponent.test.ts`, and a
  unit test with two instances on one page wherever a component's rule depends on its props.
