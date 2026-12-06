# Cart Keeper

Chrome extension (Manifest V3) that saves products from online stores into one local list. No backend, no accounts, all data stays in `chrome.storage.local`.

## Product overview

- The popup shows saved products grouped by store and an **Add** / **Update** button for the product on the active tab.
- The toolbar icon is colored on pages where a product can be saved and gray elsewhere.
- Product detection order: store integrations, then schema.org data, then generic page signals. The README, `pages/how-it-works.html` and `src/content/adapters/index.ts` must describe the same order.
- Privacy promise (`privacy-policy.md` and `pages/privacy-policy.html`, keep them in sync): nothing leaves the browser, no third-party services. Do not add network requests, remote fonts or analytics without updating both policy files and the store listing.

## Code map

```
src/
  main.tsx, app.tsx, index.css     popup entry, popup screen, Tailwind theme
  components/                      popup UI, one folder per area, private parts in <area>/components/
  background/service-worker.ts     toolbar icon and title per tab
  content/content-script.ts        answers popup and service worker, reports status changes on DOM changes
  content/adapters/                product parsers: stores/, schema-org.ts, generic-product.ts, shared helpers.ts
  utils/types.ts                   Product, SavedProduct, message and response types
  utils/validation.ts              parsing of stored data
  utils/storage/saved-products.ts  the only module that talks to chrome.storage
  utils/helpers/                   pure logic: product URLs, store grouping, formatting
  utils/hooks/                     hooks shared by several components
  utils/active-tab.ts              asks the active tab's content script for its product
pages/                             static pages (how it works, privacy policy), built by Vite with src/pages.css
public/                            manifest, icons, store screenshots (copied to dist as is)
```

### Build entries

`vite.config.ts` builds the popup (`index.html`), the two static pages in `pages/`, `content.js` and `background.js`. The manifest references `index.html`, `content.js` and `background.js` by these fixed names; the popup footer links to `/pages/how-it-works.html` and `/pages/privacy-policy.html`.

- `content.js` runs as a classic script, so it must not share runtime code with the popup: Rollup would move it into a chunk and `content.js` would start with an `import`. Code under `src/content` imports only types from `@/`; ESLint enforces this. After a build, `dist/content.js` must not contain `import`.
- `background.js` is a module service worker and may import shared code.

### Messages

- Popup → content: `GET_PRODUCT` → `{ product }`.
- Service worker → content: `GET_PRODUCT_STATUS` → `{ canSave }`, on tab activation and when a tab finishes loading.
- Content → service worker: `PRODUCT_STATUS_CHANGED` with `canSave`, only when the status changed since it was last reported. DOM changes are debounced (300 ms) with a 2 s max wait.

## State and persistence

- Saved products live under the storage key `favorites` (the name earlier versions used, never rename it).
- Every read goes through `parseSavedProducts`: broken items are dropped, missing optional fields get defaults.
- Writes go through one queue in `saved-products.ts`; each change reads the current list inside the queue.
- Product URLs are normalized (`normalizeProductUrl`: tracking params and hash removed, params sorted) before saving and compared with `isSameProductUrl`. Links opened from the popup get `utm_source=cart_keeper_extension`.
- The popup keeps its state in `App` with `useState`; there is no store library.

## Code style

The owner's `ts-react-code-style` skill applies, adapted to a web extension with Tailwind:

- kebab-case file names, named exports, `const` arrow functions, `type` instead of `interface`.
- Imports: React, third-party, `@/` aliases, relative; `@/` for anything outside the current folder group, relative inside it. Prettier sorts them.
- Components: props type `<Component>Props` right above the component; prop order data, booleans, callbacks; handlers `handle<Action>`, callback props `on<Action>`; `condition ? <X /> : null`, never `&&`; keys with a prefix (`` `saved-product-${item.url}` ``).
- Inside a component: hooks, state, derived values, then handlers. No `setState` in effects; derive state during render (see `saved-products-list-section.tsx`).
- Buttons with async handlers use `useSinglePress`, so a double click does not run the action twice.
- Colors: Tailwind theme tokens from `index.css` (`accent`, `accent-hover`) and Tailwind grays, no hex values in components.
- Icons from `lucide-react` with the `Icon` suffix (`ShoppingBasketIcon`); decorative icons get `aria-hidden`.
- Parsers return `Product | null` and never throw on purpose; `parseProductFromPage` catches and logs anything unexpected so one broken store does not stop the rest.
- Every `if` has braces and blank lines around it (ESLint `curly`, `padding-line-between-statements`).
- `catch (error)` always; awaited actions log `console.error('Failed to <action>', error)`.
- Comments explain why, not what. No commented-out code.
- Prettier: 4 spaces, single quotes, no semicolons, trailing commas, 120 columns. `public/` is not formatted by Prettier.

## Product cards

Saved product cards use the sizes and spacing of the Trodo Favorites cards, with Cart Keeper's own colors: 60 px image, 20 px between the image and the text and 20 px above and below each card, no extra side padding, name 14/20 weight 500, save date 12/16 in normal case, price 14/20, Remove 14/20 weight 500.

## Static pages

`pages/how-it-works.html` and `pages/privacy-policy.html` use `src/pages.css` only, no inline styles. They share the scale of the Trodo Favorites pages with the popup's colors: body 14/20, lead 16/24 (`.lead`), meta 13/20 (`.meta`), h1 34/42 with -0.7 px tracking, section headings 18/24 with a divider above, links in the accent color at weight 500 without underline, 680 px reading width.

## Tests

Vitest, `<file>.test.ts` next to the code. Covered: price and currency parsing, URL normalization, store grouping, stored data validation, storage queue and races, Wildberries image URLs. Add a test for any new parsing rule or storage behavior, and pin exact URL formats.

## Collaboration preferences

- Reply in Russian; code, comments and docs stay in English.
- Do not commit or push unless asked.
- Keep changes focused; do not reformat unrelated files.
- Package updates: read the changelog of every major update. TypeScript stays on 6.x until `typescript-eslint` supports 7.

## Cleanup checklist

- Every dependency is used; nothing imported is undeclared.
- No unused files, exports, props, styles, icons or assets.
- Naming, handlers, prop order, keys, ternaries and braces follow the rules above.
- `dist/content.js` has no `import` after `npm run build`.
- README, how-it-works page and privacy policies match the code.
- Potential bugs: races between async calls, double clicks, listeners and timers without cleanup, unnormalized stored data.

## Common commands

```bash
npm install
npm run build        # dist/ for "Load unpacked"
npm run typecheck
npm run lint
npm run format:check
npm test
```
