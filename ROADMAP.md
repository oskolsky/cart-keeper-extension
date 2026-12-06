# Roadmap

## Price tracking

Show how the price of a saved product changed since it was saved.

**Status:** UI preview on hardcoded data. `IS_PRICE_TRACKING_PREVIEW` in `src/mocks/price-tracking-preview.ts` replaces the saved list and the active tab product with sample products. Code kept only for the preview is marked with a `TODO` pointing here; remove all of it (the mock file and the `visible…` values in `app.tsx`) when real data is wired.

**UI in the preview:**

- Header notice when the product on the active tab is saved and its price changed.
- Banner above the list with the number of products that got cheaper.
- A pill with the number of drops in each store header, so drops are visible in collapsed sections.
- In an item: the current price, the saved price struck through, a −N% / +N% pill that opens the price history (step chart and a list of checks), and "checked … ago".

**Data:** `SavedProduct.priceHistory` (`{ price, checkedAt }[]`, oldest first). The first point is the price at the first save; the change is always shown against it.

**Open questions:**

- Does **Update** reset the saved price or only add a history point?
- Who records a check. The content script cannot import the storage module (see AGENTS.md, build entries), so the likely path is the content script sending the parsed product to the service worker, which updates storage for saved URLs.
- How many points to keep, and whether to store a point when the price did not change (needed for "checked … ago").
- Toolbar badge on product pages with a price drop.
- Changes of currency between checks (store switched region).
