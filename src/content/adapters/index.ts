import type { Product } from '@/utils/types'

import { parseGenericProduct } from './generic-product'
import { parseSchemaOrgProduct } from './schema-org'
import { parseAmazonProduct, parseSteamProduct, parseTrodoProduct, parseWildberriesProduct } from './stores'

// Store parsers know their page layouts, so they run first. The heuristic generic parser always runs last.
const PRODUCT_PARSERS: (() => Product | null)[] = [
    parseTrodoProduct,
    parseSteamProduct,
    parseAmazonProduct,
    parseWildberriesProduct,
    parseSchemaOrgProduct,
    parseGenericProduct,
]

export const parseProductFromPage = () => {
    for (const parseProduct of PRODUCT_PARSERS) {
        try {
            const product = parseProduct()

            if (product) {
                return product
            }
        } catch (error) {
            // A store can change its markup at any time, one broken parser must not stop the others.
            console.error('Cart Keeper failed to parse the product', error)
        }
    }

    return null
}
