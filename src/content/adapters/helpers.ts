import type { Product } from '@/utils/types'

export type ParsedPrice = {
    currency: string
    value: number
}

export type PriceTextOptions = {
    allowFree?: boolean
    requireCurrency?: boolean
}

const CURRENCY_CODES = [
    'AED',
    'AMD',
    'AUD',
    'BGN',
    'BRL',
    'BYN',
    'CAD',
    'CHF',
    'CLP',
    'CNY',
    'COP',
    'CZK',
    'DKK',
    'EGP',
    'EUR',
    'GBP',
    'GEL',
    'HKD',
    'HUF',
    'IDR',
    'ILS',
    'INR',
    'JPY',
    'KGS',
    'KRW',
    'KZT',
    'MXN',
    'MYR',
    'NOK',
    'NZD',
    'PEN',
    'PHP',
    'PLN',
    'RON',
    'RUB',
    'SAR',
    'SEK',
    'SGD',
    'THB',
    'TJS',
    'TRY',
    'TWD',
    'UAH',
    'USD',
    'UZS',
    'VND',
    'ZAR',
]

// Case-sensitive, so words such as "try" or "amd" in a price block are not taken for currency codes.
const CURRENCY_CODE_PATTERNS = CURRENCY_CODES.map(code => ({ code, pattern: new RegExp(`\\b${code}\\b`) }))

// Longer symbols come first, so "R$" is not read as "$".
const CURRENCY_SYMBOLS = [
    'R$',
    'CA$',
    'A$',
    'NZ$',
    'US$',
    'руб.',
    'руб',
    'р.',
    '₽',
    'zł',
    '$',
    '€',
    '£',
    '¥',
    '₹',
    '₩',
    '₺',
    '₴',
    '₫',
    '₪',
    '฿',
    '₱',
    '₸',
]

const RUBLE_SYMBOLS = ['руб.', 'руб', 'р.', '₽']

const FREE_PRICE_PATTERN = /free(?:\s+to\s+play)?|бесплатно|gratis/i

const META_PRICE_AMOUNT_SELECTORS = ['meta[property="product:price:amount"]', 'meta[property="og:price:amount"]']

const META_PRICE_CURRENCY_SELECTORS = ['meta[property="product:price:currency"]', 'meta[property="og:price:currency"]']

const PRICE_PATTERN = /\d+(?:[.,\s]\d{3})*(?:[.,]\d{1,2})?/

// Page

export const matchesAnyHostname = (domains: string[]) => {
    const hostname = window.location.hostname.toLowerCase()

    return domains.some(domain => hostname === domain || hostname.endsWith(`.${domain}`))
}

export const getPageMarketplaceName = () => {
    return window.location.hostname.replace(/^www\./, '')
}

export const getPageMarketplaceUrl = () => {
    return window.location.origin
}

export const getCanonicalUrl = () => {
    return document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href?.trim() || window.location.href
}

export const toAbsoluteUrl = (url: string, fallback = '') => {
    if (!url) {
        return fallback
    }

    try {
        return new URL(url, window.location.href).toString()
    } catch (error) {
        return fallback
    }
}

// Elements

export const getMetaContent = (selector: string) => {
    return document.querySelector<HTMLMetaElement>(selector)?.content?.trim() ?? ''
}

export const readElementValue = (element: Element | null) => {
    if (!element) {
        return ''
    }

    if (element instanceof HTMLMetaElement) {
        return element.content.trim()
    }

    if (element instanceof HTMLImageElement) {
        return element.currentSrc || element.src || element.dataset.src || ''
    }

    if (element instanceof HTMLAnchorElement) {
        return element.href.trim()
    }

    return (
        element.textContent?.trim() ||
        element.getAttribute('aria-label')?.trim() ||
        element.getAttribute('content')?.trim() ||
        ''
    )
}

export const getFirstElementValue = (selectors: string[], root: ParentNode = document) => {
    for (const selector of selectors) {
        const value = readElementValue(root.querySelector(selector))

        if (value) {
            return value
        }
    }

    return ''
}

// Prices

export const normalizeText = (text: string) => {
    return text.replace(/\s+/g, ' ').trim()
}

/** Reads the first number in the text. A single separator followed by three digits is a thousands separator. */
export const parsePriceValue = (text: string) => {
    const priceMatch = normalizeText(text).match(PRICE_PATTERN)

    if (!priceMatch) {
        return null
    }

    const normalizedPrice = priceMatch[0].replace(/\s/g, '')
    const lastDotIndex = normalizedPrice.lastIndexOf('.')
    const lastCommaIndex = normalizedPrice.lastIndexOf(',')
    const separatorIndex = Math.max(lastDotIndex, lastCommaIndex)

    if (separatorIndex > -1 && normalizedPrice.length - separatorIndex - 1 === 3) {
        return toPriceNumber(normalizedPrice.replace(/[.,]/g, ''))
    }

    const decimalSeparator = lastDotIndex > lastCommaIndex ? '.' : ','
    const thousandsSeparator = decimalSeparator === '.' ? ',' : '.'

    return toPriceNumber(normalizedPrice.replaceAll(thousandsSeparator, '').replace(decimalSeparator, '.'))
}

export const parseCurrency = (text: string) => {
    const symbol = CURRENCY_SYMBOLS.find(currencySymbol => text.includes(currencySymbol))

    if (symbol) {
        return RUBLE_SYMBOLS.includes(symbol) ? 'RUB' : symbol
    }

    return CURRENCY_CODE_PATTERNS.find(({ pattern }) => pattern.test(text))?.code ?? ''
}

export const parsePriceText = (
    text: string,
    { allowFree = false, requireCurrency = true }: PriceTextOptions = {},
): ParsedPrice | null => {
    const normalizedText = normalizeText(text)

    if (!normalizedText) {
        return null
    }

    const currency = parseCurrency(normalizedText)
    const value = parsePriceValue(normalizedText)

    if (value !== null && (currency || !requireCurrency)) {
        return { currency, value }
    }

    // Checked after a real price, so text such as "Free demo" next to a price does not make the product free.
    if (allowFree && FREE_PRICE_PATTERN.test(normalizedText)) {
        return { currency: '', value: 0 }
    }

    return null
}

export const getFirstParsedPrice = (
    selectors: string[],
    {
        limit = 40,
        priceOptions,
        root = document,
    }: { limit?: number; priceOptions?: PriceTextOptions; root?: ParentNode } = {},
) => {
    const priceElements = selectors.flatMap(selector => Array.from(root.querySelectorAll<HTMLElement>(selector)))

    for (const element of priceElements.slice(0, limit)) {
        const price = parsePriceText(readElementValue(element), priceOptions)

        if (price) {
            return price
        }
    }

    return null
}

export const getMetaParsedPrice = (amountSelectors = META_PRICE_AMOUNT_SELECTORS) => {
    const priceText = getFirstMetaContent(amountSelectors)

    if (!priceText) {
        return null
    }

    const price = parsePriceText(priceText, { requireCurrency: false })

    if (!price) {
        return null
    }

    return {
        ...price,
        currency: price.currency || getFirstMetaContent(META_PRICE_CURRENCY_SELECTORS),
    }
}

// Product

export const buildProduct = ({
    imageUrl,
    name,
    price,
    url = getCanonicalUrl(),
}: {
    imageUrl: string
    name: string
    price: ParsedPrice | null
    url?: string
}): Product | null => {
    if (!name || !imageUrl || !price) {
        return null
    }

    return {
        marketplaceName: getPageMarketplaceName(),
        marketplaceUrl: getPageMarketplaceUrl(),
        name,
        imageUrl,
        price: price.value,
        currency: price.currency,
        url: toAbsoluteUrl(url, window.location.href),
    }
}

const getFirstMetaContent = (selectors: string[]) => {
    for (const selector of selectors) {
        const content = getMetaContent(selector)

        if (content) {
            return content
        }
    }

    return ''
}

const toPriceNumber = (text: string) => {
    const value = Number(text)

    return Number.isNaN(value) ? null : value
}
