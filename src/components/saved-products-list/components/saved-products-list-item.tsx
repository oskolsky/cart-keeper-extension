import { useState } from 'react'

import { ImageOffIcon, Trash2Icon } from 'lucide-react'

import { formatCheckedAt, formatSavedAt } from '@/utils/helpers/format'
import { getLastCheckedAt, getPriceChange } from '@/utils/helpers/price-history'
import { buildTrackedProductUrl } from '@/utils/helpers/product-url'
import { useSinglePress } from '@/utils/hooks/use-single-press'
import type { SavedProduct } from '@/utils/types'

import { SavedProductsListItemPrice } from './saved-products-list-item-price'
import { SavedProductsListItemPriceHistory } from './saved-products-list-item-price-history'

type SavedProductsListItemProps = {
    item: SavedProduct
    onRemove: (url: string) => Promise<void>
}

export const SavedProductsListItem = ({ item, onRemove }: SavedProductsListItemProps) => {
    const [isHistoryExpanded, setIsHistoryExpanded] = useState(false)

    const productUrl = buildTrackedProductUrl(item.url)
    const priceChange = getPriceChange(item)
    const savedAtLabel = formatSavedAt(item.savedAt)
    const lastCheckedAt = getLastCheckedAt(item)
    // Only a later visit to the product page counts as a check.
    const checkedAtLabel = lastCheckedAt === item.savedAt ? '' : formatCheckedAt(lastCheckedAt)

    const handleRemove = useSinglePress(() => onRemove(item.url))

    const handleToggleHistory = () => {
        setIsHistoryExpanded(currentValue => !currentValue)
    }

    return (
        <div className="border-b border-gray-200 px-3 py-5 last:border-0">
            <div className="flex gap-x-5">
                <a href={productUrl} target="_blank" rel="noreferrer" className="shrink-0">
                    {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="size-16 object-cover object-center" />
                    ) : (
                        <div className="flex size-16 items-center justify-center bg-gray-100 text-gray-300">
                            <ImageOffIcon size={24} aria-label={item.name} />
                        </div>
                    )}
                </a>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <a
                        href={productUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="line-clamp-1 text-sm font-medium hover:text-accent"
                    >
                        {item.name}
                    </a>

                    <SavedProductsListItemPrice
                        price={item.price}
                        currency={item.currency}
                        priceChange={priceChange}
                        isHistoryExpanded={isHistoryExpanded}
                        onToggleHistory={handleToggleHistory}
                    />

                    <div className="flex min-w-0 items-center justify-between gap-3">
                        <div className="min-w-0 truncate text-xs text-gray-400">
                            {savedAtLabel ? `Saved ${savedAtLabel}` : null}
                            {savedAtLabel && checkedAtLabel ? ' · ' : null}
                            {checkedAtLabel ? `checked ${checkedAtLabel}` : null}
                        </div>

                        <button
                            type="button"
                            className="-m-1 shrink-0 cursor-pointer rounded p-1 text-gray-400 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
                            title="Remove"
                            aria-label={`Remove ${item.name}`}
                            onClick={handleRemove}
                        >
                            <Trash2Icon size={15} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>

            {priceChange && isHistoryExpanded && item.priceHistory ? (
                <SavedProductsListItemPriceHistory
                    points={item.priceHistory}
                    currency={item.currency}
                    direction={priceChange.direction}
                />
            ) : null}
        </div>
    )
}
