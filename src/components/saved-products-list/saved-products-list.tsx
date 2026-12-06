import { useMemo } from 'react'

import { groupSavedProductsByMarketplace } from '@/utils/helpers/marketplace'
import type { SavedProduct } from '@/utils/types'

import { SavedProductsListEmptyState } from './components/saved-products-list-empty-state'
import { SavedProductsListItem } from './components/saved-products-list-item'
import { SavedProductsListSection } from './components/saved-products-list-section'

/** A new id on every save, so the store's section opens again even if the user closed it. */
export type OpenGroupRequest = {
    groupKey: string
    id: number
}

type SavedProductsListProps = {
    items: SavedProduct[]
    openGroupRequest: OpenGroupRequest | null
    onRemoveProduct: (url: string) => Promise<void>
}

export const SavedProductsList = ({ items, openGroupRequest, onRemoveProduct }: SavedProductsListProps) => {
    const groups = useMemo(() => groupSavedProductsByMarketplace(items), [items])

    if (items.length === 0) {
        return <SavedProductsListEmptyState />
    }

    return (
        <div className="px-5">
            {groups.map(group => (
                <SavedProductsListSection
                    key={`marketplace-group-${group.key}`}
                    title={group.marketplaceName}
                    count={group.items.length}
                    openRequestId={openGroupRequest?.groupKey === group.key ? openGroupRequest.id : 0}
                >
                    {group.items.map(item => (
                        <SavedProductsListItem
                            key={`saved-product-${item.url}`}
                            item={item}
                            onRemove={onRemoveProduct}
                        />
                    ))}
                </SavedProductsListSection>
            ))}
        </div>
    )
}
