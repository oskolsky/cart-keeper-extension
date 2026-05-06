import type { MarketplaceAdapter } from '../../../types'
import {
    buildProduct,
    getFirstElementValue,
    getFirstParsedPrice,
    getMetaParsedPrice,
    matchesAnyHostname,
    toAbsoluteUrl,
} from '../helpers'

const WILDBERRIES_DOMAINS = [
    'wildberries.ru',
    'wildberries.by',
    'wildberries.kz',
    'wildberries.am',
    'wildberries.uz',
    'wildberries.kg',
    'wildberries.tj',
    'wildberries.ge',
]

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

const BASKET_VOLUME_LIMITS = [
    143, 287, 431, 719, 1007, 1061, 1115, 1169, 1313, 1601, 1655, 1919, 2045, 2189, 2405, 2621, 2837, 3053, 3269,
    3485, 3701, 3917, 4133,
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

const getProductId = () => {
    const match = window.location.pathname.match(/\/catalog\/(\d+)\/detail\.aspx/i)

    return match?.[1] ?? ''
}

const getProductUrl = () => {
    const productId = getProductId()
    if (!productId) return window.location.href

    return `${window.location.origin}/catalog/${productId}/detail.aspx`
}

const getBasketNumber = (volume: number) => {
    const basketIndex = BASKET_VOLUME_LIMITS.findIndex(limit => volume <= limit)

    return String(basketIndex === -1 ? BASKET_VOLUME_LIMITS.length + 1 : basketIndex + 1).padStart(2, '0')
}

const getImageUrlFromProductId = () => {
    const productId = getProductId()
    if (!productId) return ''

    const volume = Math.floor(Number(productId) / 100000)
    const part = Math.floor(Number(productId) / 1000)
    if (!volume || !part) return ''

    return `https://basket-${getBasketNumber(volume)}.wbbasket.ru/vol${volume}/part${part}/${productId}/images/big/1.webp`
}

const getName = () => {
    return getFirstElementValue(NAME_SELECTORS)
}

const getImageUrl = () => {
    return toAbsoluteUrl(getFirstElementValue(IMAGE_SELECTORS)) || getImageUrlFromProductId()
}

const getPrice = () => {
    return (
        getMetaParsedPrice() ??
        getFirstParsedPrice(PRICE_SELECTORS, {
            priceOptions: {
                requireCurrency: false,
            },
        })
    )
}

const isProductPage = () => {
    return matchesAnyHostname(WILDBERRIES_DOMAINS) && Boolean(getProductId()) && Boolean(getName())
}

const parseProduct = () => {
    if (!isProductPage()) return null

    try {
        return buildProduct({
            name: getName(),
            imageUrl: getImageUrl(),
            price: getPrice(),
            url: getProductUrl(),
        })
    } catch {
        return null
    }
}

export const wildberriesAdapter: MarketplaceAdapter = {
    isProductPage,
    parseProduct,
}
