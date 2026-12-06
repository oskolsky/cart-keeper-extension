import type { Product } from '@/utils/types'

import { buildProduct, getMetaContent, parsePriceValue, readElementValue, toAbsoluteUrl } from './helpers'

type JsonObject = Record<string, unknown>

// Kept here rather than imported from utils: a value shared with the popup would become a chunk import in content.js.
const isRecord = (value: unknown): value is JsonObject => {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Reads structured product data (JSON-LD first, then microdata) that stores publish for search engines. */
export const parseSchemaOrgProduct = (): Product | null => {
    const product = parseJsonLdScripts().flatMap(findJsonLdProducts)[0]

    return product ? parseJsonLdProduct(product) : parseMicrodataProduct()
}

// JSON-LD

const parseJsonLdScripts = () => {
    return Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'))
        .map(script => {
            try {
                return JSON.parse(script.textContent || '') as unknown
            } catch (error) {
                return null
            }
        })
        .filter(Boolean)
}

const findJsonLdProducts = (value: unknown): JsonObject[] => {
    const products: JsonObject[] = []

    const visit = (node: unknown) => {
        if (Array.isArray(node)) {
            node.forEach(visit)

            return
        }

        if (!isRecord(node)) {
            return
        }

        if (isProduct(node) && getPrimaryOffer(node)) {
            products.push(node)
        }

        Object.values(node).forEach(visit)
    }

    visit(value)

    return products
}

const parseJsonLdProduct = (product: JsonObject): Product | null => {
    const offer = getPrimaryOffer(product)
    const value = parsePriceValue(getText(offer?.price ?? offer?.lowPrice ?? offer?.highPrice))

    return buildProduct({
        name: getText(product.name),
        imageUrl: toAbsoluteUrl(getFirstText(product.image) || getMetaContent('meta[property="og:image"]')),
        price: value === null ? null : { currency: getText(offer?.priceCurrency), value },
        url: getText(product.url) || window.location.href,
    })
}

const getPrimaryOffer = (product: JsonObject) => {
    return toArray(product.offers).find(offer => isRecord(offer) && isOffer(offer)) as JsonObject | undefined
}

const isProduct = (node: JsonObject) => {
    return getTypes(node).some(type => type.endsWith('product'))
}

// "aggregateoffer" also ends with "offer".
const isOffer = (node: JsonObject) => {
    return getTypes(node).some(type => type.endsWith('offer'))
}

const getTypes = (node: JsonObject) => {
    return toArray(node['@type']).map(type => getText(type).toLowerCase())
}

const getText = (value: unknown): string => {
    if (typeof value === 'string') {
        return value.trim()
    }

    if (typeof value === 'number') {
        return String(value)
    }

    if (isRecord(value)) {
        return getText(value.url) || getText(value.contentUrl) || getText(value.name) || getText(value['@id'])
    }

    return ''
}

const getFirstText = (value: unknown) => {
    return toArray(value).map(getText).find(Boolean) || ''
}

const toArray = (value: unknown): unknown[] => {
    if (value === undefined) {
        return []
    }

    return Array.isArray(value) ? value : [value]
}

// Microdata

const parseMicrodataProduct = (): Product | null => {
    const productElement = findMicrodataElement(document, element =>
        getItemType(element).includes('schema.org/product'),
    )

    if (!productElement) {
        return null
    }

    const offerElement = findMicrodataElement(productElement, element => {
        return getItemType(element).includes('schema.org/offer') || element.getAttribute('itemprop') === 'offers'
    })

    if (!offerElement) {
        return null
    }

    const value = parsePriceValue(readElementValue(offerElement.querySelector('[itemprop="price"]')))

    return buildProduct({
        name: readElementValue(productElement.querySelector('[itemprop="name"]')),
        imageUrl: toAbsoluteUrl(readElementValue(productElement.querySelector('[itemprop="image"]'))),
        price:
            value === null
                ? null
                : { currency: readElementValue(offerElement.querySelector('[itemprop="priceCurrency"]')), value },
        url: readElementValue(productElement.querySelector('[itemprop="url"]')) || window.location.href,
    })
}

const findMicrodataElement = (root: ParentNode, predicate: (element: HTMLElement) => boolean) => {
    return Array.from(root.querySelectorAll<HTMLElement>('[itemtype], [itemprop="offers"]')).find(predicate) ?? null
}

const getItemType = (element: HTMLElement) => {
    return (element.getAttribute('itemtype') ?? '').toLowerCase()
}
