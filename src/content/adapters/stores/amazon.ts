import type { MarketplaceAdapter } from '../../../types'
import {
    buildProduct,
    getFirstElementValue,
    getFirstParsedPrice,
    getMetaParsedPrice,
    getMetaContent,
    matchesAnyHostname,
    parseCurrency,
    parsePriceValue,
    toAbsoluteUrl,
} from '../helpers'

const AMAZON_DOMAINS = [
    'amazon.com',
    'amazon.co.uk',
    'amazon.de',
    'amazon.fr',
    'amazon.it',
    'amazon.es',
    'amazon.ca',
    'amazon.com.au',
    'amazon.co.jp',
    'amazon.in',
    'amazon.nl',
    'amazon.se',
    'amazon.pl',
    'amazon.sg',
    'amazon.ae',
    'amazon.sa',
    'amazon.eg',
    'amazon.com.br',
    'amazon.com.mx',
    'amazon.com.tr',
    'amazon.com.be',
    'amazon.ie',
    'amazon.co.za',
]

const NAME_SELECTORS = ['#productTitle', '#title #productTitle', 'h1 span#title']
const IMAGE_SELECTORS = ['#landingImage', '#imgTagWrapperId img', '#main-image-container img']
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

const getAsinFromPath = () => {
    const match = window.location.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i)

    return match?.[1]?.toUpperCase() ?? ''
}

const getProductUrl = () => {
    const asin = getAsinFromPath()
    if (!asin) return window.location.href

    return `${window.location.origin}/dp/${asin}`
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

    return toAbsoluteUrl(imageUrl ?? '')
}

const getPriceFromPriceBlocks = () => {
    for (const priceBlock of PRICE_BLOCK_SELECTORS.flatMap(selector =>
        Array.from(document.querySelectorAll<HTMLElement>(selector)),
    )) {
        const symbol = getFirstElementValue(['.a-price-symbol'], priceBlock)
        const whole = getFirstElementValue(['.a-price-whole'], priceBlock)
        const fraction = getFirstElementValue(['.a-price-fraction'], priceBlock)
        const currency = parseCurrency(symbol)
        const value = parsePriceValue(fraction ? `${whole}.${fraction}` : whole)

        if (value !== null) {
            return {
                currency,
                value,
            }
        }
    }

    return null
}

const getPrice = () => {
    return (
        getMetaParsedPrice() ??
        getPriceFromPriceBlocks() ??
        getFirstParsedPrice(PRICE_SELECTORS, {
            priceOptions: {
                requireCurrency: false,
            },
        })
    )
}

const isProductPage = () => {
    return matchesAnyHostname(AMAZON_DOMAINS) && Boolean(getAsinFromPath()) && Boolean(getName())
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

export const amazonAdapter: MarketplaceAdapter = {
    isProductPage,
    parseProduct,
}
