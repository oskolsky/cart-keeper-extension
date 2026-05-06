import type { MarketplaceAdapter } from '../../../types'
import {
    buildProduct,
    getFirstElementValue,
    getFirstParsedPrice,
    matchesAnyHostname,
    toAbsoluteUrl,
} from '../helpers'

const TRODO_DOMAINS = [
    'eurodel.no',
    'trodo.com',
    'trodo.se',
    'trodo.fi',
    'trodo.ee',
    'trodo.lv',
    'trodo.lt',
    'trodo.fr',
    'trodo.es',
    'trodo.de',
    'trodo.pl',
    'trodo.dk',
    'trodo.cz',
    'trodo.nl',
    'trodo.pt',
    'trodo.it',
    'trodo.ae',
]

const NAME_SELECTORS = ['.product-info h1']
const IMAGE_SELECTORS = ['.product-img-block img']
const PRICE_SELECTORS = ['.price-block .price']

const getName = () => {
    return getFirstElementValue(NAME_SELECTORS)
}

const getImageUrl = () => {
    return toAbsoluteUrl(getFirstElementValue(IMAGE_SELECTORS))
}

const getPrice = () => {
    return getFirstParsedPrice(PRICE_SELECTORS, {
        priceOptions: {
            requireCurrency: false,
        },
    })
}

const isProductPage = () => {
    return matchesAnyHostname(TRODO_DOMAINS) && Boolean(getName())
}

const parseProduct = () => {
    if (!isProductPage()) return null

    try {
        return buildProduct({
            name: getName(),
            imageUrl: getImageUrl(),
            price: getPrice(),
            url: window.location.href,
        })
    } catch {
        return null
    }
}

export const trodoAdapter: MarketplaceAdapter = {
    isProductPage,
    parseProduct,
}
