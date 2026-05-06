import type { MarketplaceAdapter } from '../../types'
import { genericProductAdapter } from './genericProduct'
import { schemaOrgAdapter } from './schemaOrg'
import { amazonAdapter, steamAdapter, trodoAdapter, wildberriesAdapter } from './stores'

const adapters: MarketplaceAdapter[] = [
    trodoAdapter,
    steamAdapter,
    amazonAdapter,
    wildberriesAdapter,
    schemaOrgAdapter,
    genericProductAdapter,
]

export const parseProductFromAdapters = () => {
    for (const adapter of adapters) {
        if (!adapter.isProductPage()) continue

        const product = adapter.parseProduct()
        if (product) return product
    }

    return null
}
