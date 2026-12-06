// TODO: Remove with the price tracking preview, see "Price tracking" in ROADMAP.md.
import type { PriceHistoryPoint, SavedProduct } from '@/utils/types'

/** Shows hardcoded products with price history instead of the saved list, to review the design. */
export const IS_PRICE_TRACKING_PREVIEW = true

const DAY_MS = 24 * 60 * 60 * 1000

const daysAgo = (days: number) => {
    return new Date(Date.now() - days * DAY_MS).toISOString()
}

const buildHistory = (points: [price: number, days: number][]): PriceHistoryPoint[] => {
    return points.map(([price, days]) => ({ price, checkedAt: daysAgo(days) }))
}

const buildPreviewImage = (background: string, foreground: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${background}"/><rect x="18" y="18" width="28" height="28" rx="6" fill="${foreground}"/></svg>`

    return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

// Newest save first, the order storage keeps.
export const PRICE_TRACKING_PREVIEW_ITEMS: SavedProduct[] = [
    {
        marketplaceName: 'amazon.com',
        marketplaceUrl: 'https://www.amazon.com',
        name: 'Kindle Paperwhite 16 GB, 7" glare-free display',
        imageUrl: buildPreviewImage('#e0f2fe', '#0369a1'),
        price: 169.99,
        currency: 'USD',
        url: 'https://www.amazon.com/dp/B0PREVIEW1',
        savedAt: daysAgo(6),
        priceHistory: buildHistory([
            [159.99, 6],
            [169.99, 1],
        ]),
    },
    {
        marketplaceName: 'store.steampowered.com',
        marketplaceUrl: 'https://store.steampowered.com',
        name: "Baldur's Gate 3",
        imageUrl: buildPreviewImage('#fef3c7', '#b45309'),
        price: 41.99,
        currency: 'EUR',
        url: 'https://store.steampowered.com/app/1086940/',
        savedAt: daysAgo(20),
        priceHistory: buildHistory([
            [59.99, 20],
            [59.99, 9],
            [41.99, 0],
        ]),
    },
    {
        marketplaceName: 'wildberries.ru',
        marketplaceUrl: 'https://www.wildberries.ru',
        name: 'Кроссовки беговые Pegasus 41',
        imageUrl: buildPreviewImage('#fae8ff', '#a21caf'),
        price: 12990,
        currency: 'RUB',
        url: 'https://www.wildberries.ru/catalog/254123456/detail.aspx',
        savedAt: daysAgo(34),
        priceHistory: buildHistory([
            [12990, 34],
            [12990, 3],
        ]),
    },
    {
        marketplaceName: 'amazon.com',
        marketplaceUrl: 'https://www.amazon.com',
        name: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
        imageUrl: buildPreviewImage('#f1f5f9', '#334155'),
        price: 329.99,
        currency: 'USD',
        url: 'https://www.amazon.com/dp/B0PREVIEW2',
        savedAt: daysAgo(65),
        priceHistory: buildHistory([
            [399.99, 65],
            [379.99, 41],
            [348, 30],
            [359.99, 12],
            [329.99, 1],
        ]),
    },
    {
        marketplaceName: 'trodo.lv',
        marketplaceUrl: 'https://www.trodo.lv',
        name: 'Bosch Aerotwin A863S wiper blades',
        imageUrl: buildPreviewImage('#dcfce7', '#15803d'),
        price: 31.2,
        currency: 'EUR',
        url: 'https://www.trodo.lv/bosch-aerotwin-a863s',
        savedAt: daysAgo(80),
        priceHistory: buildHistory([[31.2, 80]]),
    },
]

/** The headphones are "open" in the active tab, so the header shows the price notice. */
export const PRICE_TRACKING_PREVIEW_CURRENT_PRODUCT = PRICE_TRACKING_PREVIEW_ITEMS[3]
