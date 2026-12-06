import type { Product, SavedProduct } from '@/utils/types'

export type SavedProductsGroup = {
    key: string
    marketplaceName: string
    marketplaceUrl: string
    items: SavedProduct[]
}

type MarketplaceData = Pick<Product, 'marketplaceName' | 'marketplaceUrl'>

export const getMarketplaceGroupKey = ({ marketplaceName, marketplaceUrl }: MarketplaceData) => {
    return `${marketplaceName}:${marketplaceUrl}`
}

/** Groups keep the order of their first item, so the store saved to most recently comes first. */
export const groupSavedProductsByMarketplace = (items: SavedProduct[]) => {
    const groupsByKey = new Map<string, SavedProductsGroup>()

    items.forEach(item => {
        const key = getMarketplaceGroupKey(item)
        const group = groupsByKey.get(key)

        if (group) {
            group.items.push(item)

            return
        }

        groupsByKey.set(key, {
            key,
            marketplaceName: item.marketplaceName,
            marketplaceUrl: item.marketplaceUrl,
            items: [item],
        })
    })

    return Array.from(groupsByKey.values())
}
