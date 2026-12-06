import type { Product } from '@/utils/types'

import {
    buildProduct,
    getFirstElementValue,
    getFirstParsedPrice,
    getMetaContent,
    getMetaParsedPrice,
    matchesAnyHostname,
    parseCurrency,
    parsePriceValue,
    toAbsoluteUrl,
} from '../helpers'

const AMAZON_DOMAINS = [
    'amazon.ae',
    'amazon.ca',
    'amazon.co.jp',
    'amazon.co.uk',
    'amazon.co.za',
    'amazon.com',
    'amazon.com.au',
    'amazon.com.be',
    'amazon.com.br',
    'amazon.com.mx',
    'amazon.com.tr',
    'amazon.de',
    'amazon.eg',
    'amazon.es',
    'amazon.fr',
    'amazon.ie',
    'amazon.in',
    'amazon.it',
    'amazon.nl',
    'amazon.pl',
    'amazon.sa',
    'amazon.se',
    'amazon.sg',
]

const NAME_SELECTORS = ['#productTitle', '#title #productTitle', 'h1 span#title']
const IMAGE_SELECTORS = ['#landingImage', '#imgTagWrapperId img', '#main-image-container img']

// Ordered by how reliably the block shows the price to pay.
const PRICE_SELECTORS = [
    '#corePrice_feature_div .a-price .a-offscreen',
    '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen',
    '#price_inside_buybox',
    '#newBuyBoxPrice',
    '#priceblock_ourprice',
    '#priceblock_dealprice',
    '#priceblock_saleprice',
    '#tp_price_block_total_price_ww .a-offscreen',
    '#sns-base-price .a-offscreen',
    '.apexPriceToPay .a-offscreen',
    '.priceToPay .a-offscreen',
    '.reinventPricePriceToPayMargin .a-offscreen',
]

const PRICE_BLOCK_SELECTORS = [
    '#corePrice_feature_div .a-price',
    '#corePriceDisplay_desktop_feature_div .a-price',
    '.apexPriceToPay .a-price',
    '.priceToPay .a-price',
    '.reinventPricePriceToPayMargin .a-price',
]

export const parseAmazonProduct = (): Product | null => {
    if (!matchesAnyHostname(AMAZON_DOMAINS)) {
        return null
    }

    const asin = getAsinFromPath()

    if (!asin) {
        return null
    }

    return buildProduct({
        name: getName(),
        imageUrl: getImageUrl(),
        price: getPrice(),
        // The short /dp/ link drops the product slug and the search context from the address.
        url: `${window.location.origin}/dp/${asin}`,
    })
}

const getAsinFromPath = () => {
    const match = window.location.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i)

    return match?.[1]?.toUpperCase() ?? ''
}

const getName = () => {
    return getFirstElementValue(NAME_SELECTORS) || getMetaContent('meta[property="og:title"]') || document.title
}

const getImageUrl = () => {
    const image = IMAGE_SELECTORS.map(selector => document.querySelector<HTMLImageElement>(selector)).find(Boolean)

    const imageUrl =
        image?.dataset.oldHires ||
        image?.dataset.aDynamicImage?.match(/"([^"]+)"/)?.[1] ||
        image?.currentSrc ||
        image?.src ||
        getMetaContent('meta[property="og:image"]')

    return toAbsoluteUrl(imageUrl)
}

const getPrice = () => {
    return (
        getMetaParsedPrice() ??
        getPriceFromPriceBlocks() ??
        getFirstParsedPrice(PRICE_SELECTORS, { priceOptions: { requireCurrency: false } })
    )
}

// Amazon splits a price into symbol, whole and fraction elements.
const getPriceFromPriceBlocks = () => {
    const priceBlocks = PRICE_BLOCK_SELECTORS.flatMap(selector =>
        Array.from(document.querySelectorAll<HTMLElement>(selector)),
    )

    for (const priceBlock of priceBlocks) {
        const symbol = getFirstElementValue(['.a-price-symbol'], priceBlock)
        const whole = getFirstElementValue(['.a-price-whole'], priceBlock)
        const fraction = getFirstElementValue(['.a-price-fraction'], priceBlock)
        const value = parsePriceValue(fraction ? `${whole}.${fraction}` : whole)

        if (value !== null) {
            return { currency: parseCurrency(symbol), value }
        }
    }

    return null
}
