import { TrendingDownIcon } from 'lucide-react'

type SavedProductsListPriceDropsBannerProps = {
    count: number
}

export const SavedProductsListPriceDropsBanner = ({ count }: SavedProductsListPriceDropsBannerProps) => {
    return (
        <div className="mt-4 mb-1 flex items-center gap-2.5 rounded-lg bg-price-down-surface px-3 py-2 text-xs text-price-down">
            <TrendingDownIcon size={16} className="shrink-0" aria-hidden="true" />
            <span>
                <span className="font-semibold">{count === 1 ? '1 product' : `${count} products`}</span> got cheaper
                since you saved {count === 1 ? 'it' : 'them'}
            </span>
        </div>
    )
}
