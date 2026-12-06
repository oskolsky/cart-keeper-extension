# Cart Keeper

A Chrome extension that saves products from online stores into one local list.

[![Main Screenshot](./public/images/promo.jpg)](./public/images/promo.jpg)

## Features

- Saves products from store pages with a dedicated integration (Trodo, Steam, Amazon, Wildberries), from pages with schema.org product data, and from pages with strong generic product signals
- Colors the toolbar icon when the current page can be saved
- Groups saved products by store and shows the image, price and last save date
- Updates a product that is already saved instead of adding a duplicate
- Keeps everything in the browser (`chrome.storage.local`), there is no backend

## How it works

When the popup opens, Cart Keeper asks the content script of the active tab for the product on the page. Saving stores the product name, image URL, price, currency, product URL, store name, store URL and the save date. Product URLs are stored without tracking parameters, so the same product is never saved twice.

Products are detected in three steps, the first match wins:

1. **Store integrations.** Parsers for stores with a known layout: Trodo, Steam, Amazon and Wildberries.
2. **schema.org data.** JSON-LD or microdata with a `Product` and an `Offer`, which many stores publish for search engines.
3. **Generic signals.** A buy or add-to-cart button, a title, an image and a price with a currency.

The user-facing explanation is on the [How it works](./public/how-it-works.html) page.

## Development

### Setup

```bash
git clone https://github.com/oskolsky/cart-keeper-extension.git
cd cart-keeper-extension
npm install
npm run build
```

Then load the extension in Chrome:

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `dist` folder.

After a rebuild, press the reload button on the extension card and reload open store tabs, because pages keep the old content script until they are reloaded.

### Scripts

| Command             | What it does                                         |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Popup on the Vite dev server, without extension APIs |
| `npm run build`     | Production build into `dist`                         |
| `npm run typecheck` | TypeScript check                                     |
| `npm run lint`      | ESLint                                               |
| `npm run format`    | Prettier                                             |
| `npm test`          | Vitest                                               |

### Tech stack

React, TypeScript, Vite, Tailwind CSS, Vitest, Chrome Extension Manifest V3.

### Adding a store integration

1. Add a parser in `src/content/adapters/stores` that returns a `Product` or `null` (see `trodo.ts` for the smallest example).
2. Export it from `src/content/adapters/stores/index.ts`.
3. Add it to `PRODUCT_PARSERS` in `src/content/adapters/index.ts` before the schema.org and generic parsers.

Project structure and code rules are described in [AGENTS.md](./AGENTS.md).

## Privacy

Cart Keeper does not collect or send user data. Everything is stored locally in the browser. See the [Privacy Policy](./privacy-policy.md).
