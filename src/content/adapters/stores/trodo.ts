import type { Product } from '@/utils/types'

import { buildProduct, getFirstElementValue, getFirstParsedPrice, matchesAnyHostname, toAbsoluteUrl } from '../helpers'

const TRODO_DOMAINS = [
    'eurodel.no',
    'trodo.ae',
    'trodo.com',
    'trodo.cz',
    'trodo.de',
    'trodo.dk',
    'trodo.ee',
    'trodo.es',
    'trodo.fi',
    'trodo.fr',
    'trodo.it',
    'trodo.lt',
    'trodo.lv',
    'trodo.nl',
    'trodo.pl',
    'trodo.pt',
    'trodo.se',
]

const NAME_SELECTORS = ['.product-info h1']
const IMAGE_SELECTORS = ['.product-img-block img']
const PRICE_SELECTORS = ['.price-block .price']

export const parseTrodoProduct = (): Product | null => {
    if (!matchesAnyHostname(TRODO_DOMAINS)) {
        return null
    }

    return buildProduct({
        name: getFirstElementValue(NAME_SELECTORS),
        imageUrl: toAbsoluteUrl(getFirstElementValue(IMAGE_SELECTORS)),
        price: getFirstParsedPrice(PRICE_SELECTORS, { priceOptions: { requireCurrency: false } }),
        url: window.location.href,
    })
}
