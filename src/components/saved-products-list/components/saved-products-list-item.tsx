import { ImageOffIcon } from 'lucide-react'

import { formatPrice, formatSavedAt } from '@/utils/helpers/format'
import { buildTrackedProductUrl } from '@/utils/helpers/product-url'
import { useSinglePress } from '@/utils/hooks/use-single-press'
import type { SavedProduct } from '@/utils/types'

type SavedProductsListItemProps = {
    item: SavedProduct
    onRemove: (url: string) => Promise<void>
}

export const SavedProductsListItem = ({ item, onRemove }: SavedProductsListItemProps) => {
    const productUrl = buildTrackedProductUrl(item.url)

    const handleRemove = useSinglePress(() => onRemove(item.url))

    return (
        <div className="flex gap-x-5 border-b border-gray-200 px-3 py-5 last:border-0">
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
                <div className="min-w-0">
                    <a
                        href={productUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="line-clamp-1 text-sm font-medium hover:text-accent"
                    >
                        {item.name}
                    </a>
                    <div className="text-xs text-gray-400 uppercase">{formatSavedAt(item.savedAt)}</div>
                </div>

                <div className="flex min-w-0 items-center justify-between gap-3">
                    <div className="min-w-0 truncate text-sm">{formatPrice(item.price, item.currency)}</div>

                    <button
                        type="button"
                        className="cursor-pointer text-sm font-medium text-accent hover:text-accent-hover"
                        aria-label={`Remove ${item.name}`}
                        onClick={handleRemove}
                    >
                        Remove
                    </button>
                </div>
            </div>
        </div>
    )
}
