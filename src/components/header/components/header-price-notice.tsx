import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react'

import { formatPrice, formatPriceChangePercent } from '@/utils/helpers/format'
import type { PriceChange } from '@/utils/helpers/price-history'

type HeaderPriceNoticeProps = {
    priceChange: PriceChange
    currency: string
}

export const HeaderPriceNotice = ({ priceChange, currency }: HeaderPriceNoticeProps) => {
    const isDown = priceChange.direction === 'down'
    const TrendIconComponent = isDown ? TrendingDownIcon : TrendingUpIcon

    return (
        <div
            className={`mb-4 flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs ${isDown ? 'bg-price-down-surface text-price-down' : 'bg-price-up-surface text-price-up'}`}
        >
            <TrendIconComponent size={16} className="shrink-0" aria-hidden="true" />
            <span>
                {isDown ? 'Cheaper' : 'Pricier'} than when you saved it,{' '}
                <span className="font-semibold">{formatPriceChangePercent(priceChange.percent)}</span> from{' '}
                {formatPrice(priceChange.savedPrice, currency)}
            </span>
        </div>
    )
}
