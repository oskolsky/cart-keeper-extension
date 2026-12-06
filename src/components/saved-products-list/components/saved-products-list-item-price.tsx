import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'

import { formatPrice, formatPriceChangePercent } from '@/utils/helpers/format'
import type { PriceChange } from '@/utils/helpers/price-history'

type SavedProductsListItemPriceProps = {
    price: number
    currency: string
    priceChange: PriceChange | null
    isHistoryExpanded: boolean
    onToggleHistory: () => void
}

export const SavedProductsListItemPrice = ({
    price,
    currency,
    priceChange,
    isHistoryExpanded,
    onToggleHistory,
}: SavedProductsListItemPriceProps) => {
    if (!priceChange) {
        return (
            <div className="text-sm font-semibold whitespace-nowrap text-gray-900">{formatPrice(price, currency)}</div>
        )
    }

    const isDown = priceChange.direction === 'down'
    const ChevronIconComponent = isHistoryExpanded ? ChevronUpIcon : ChevronDownIcon

    return (
        <div className="flex items-center gap-2 whitespace-nowrap">
            <span className={`text-sm font-semibold ${isDown ? 'text-price-down' : 'text-gray-900'}`}>
                {formatPrice(price, currency)}
            </span>
            <span className="text-xs text-gray-400 line-through">{formatPrice(priceChange.savedPrice, currency)}</span>
            <button
                type="button"
                className={`flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-3.5 font-semibold ${isDown ? 'bg-price-down-surface text-price-down' : 'bg-price-up-surface text-price-up'}`}
                aria-expanded={isHistoryExpanded}
                aria-label={`Price history, ${formatPriceChangePercent(priceChange.percent)} since saved`}
                onClick={onToggleHistory}
            >
                {formatPriceChangePercent(priceChange.percent)}
                <ChevronIconComponent size={12} strokeWidth={2.6} aria-hidden="true" />
            </button>
        </div>
    )
}
