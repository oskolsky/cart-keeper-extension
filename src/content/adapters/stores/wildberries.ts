import type { Product } from '@/utils/types'

import {
    buildProduct,
    getFirstElementValue,
    getFirstParsedPrice,
    getMetaParsedPrice,
    matchesAnyHostname,
    toAbsoluteUrl,
} from '../helpers'

const WILDBERRIES_DOMAINS = [
    'wildberries.am',
    'wildberries.by',
    'wildberries.ge',
    'wildberries.kg',
    'wildberries.kz',
    'wildberries.ru',
    'wildberries.tj',
    'wildberries.uz',
]

// Ordered from the most specific selector to plain headings.
const NAME_SELECTORS = [
    '[class*="productTitle" i]',
    'h1.product-page__title',
    '.product-page__title',
    '[data-link*="product.name"]',
    'h1',
    'h2',
]

const IMAGE_SELECTORS = [
    'img[alt^="Product image" i]',
    '[data-testid="activeMainPhoto"] img',
    '.product-page__img img',
    '.swiper-slide-active img',
    '.slide__content img',
    '.photo-zoom__preview img',
]

const PRICE_SELECTORS = [
    '[class*="finalPrice" i]',
    '[class*="currentPrice" i]',
    '[class*="salePrice" i]',
    '[data-testid*="finalPrice" i]',
    '[data-testid*="currentPrice" i]',
    '[data-testid*="salePrice" i]',
    '.price-block__final-price',
    '.price-block__price',
    '.product-page__price',
    '[class*="final-price" i]',
]

// Upper "vol" bounds of the image CDN hosts basket-01, basket-02 and so on, newer volumes go to the next host.
const BASKET_VOLUME_LIMITS = [
    143, 287, 431, 719, 1007, 1061, 1115, 1169, 1313, 1601, 1655, 1919, 2045, 2189, 2405, 2621, 2837, 3053, 3269, 3485,
    3701, 3917, 4133,
]

export const parseWildberriesProduct = (): Product | null => {
    if (!matchesAnyHostname(WILDBERRIES_DOMAINS)) {
        return null
    }

    const productId = getProductId()

    if (!productId) {
        return null
    }

    return buildProduct({
        name: getFirstElementValue(NAME_SELECTORS),
        imageUrl: toAbsoluteUrl(getFirstElementValue(IMAGE_SELECTORS)) || buildImageUrl(productId),
        price: getPrice(),
        url: `${window.location.origin}/catalog/${productId}/detail.aspx`,
    })
}

export const buildImageUrl = (productId: string) => {
    const volume = Math.floor(Number(productId) / 100000)
    const part = Math.floor(Number(productId) / 1000)

    if (!volume || !part) {
        return ''
    }

    return `https://basket-${getBasketNumber(volume)}.wbbasket.ru/vol${volume}/part${part}/${productId}/images/big/1.webp`
}

const getProductId = () => {
    return window.location.pathname.match(/\/catalog\/(\d+)\/detail\.aspx/i)?.[1] ?? ''
}

const getBasketNumber = (volume: number) => {
    const basketIndex = BASKET_VOLUME_LIMITS.findIndex(limit => volume <= limit)
    const basketNumber = basketIndex === -1 ? BASKET_VOLUME_LIMITS.length + 1 : basketIndex + 1

    return String(basketNumber).padStart(2, '0')
}

const getPrice = () => {
    return getMetaParsedPrice() ?? getFirstParsedPrice(PRICE_SELECTORS, { priceOptions: { requireCurrency: false } })
}
