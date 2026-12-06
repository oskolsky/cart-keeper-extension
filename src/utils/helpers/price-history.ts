import type { SavedProduct } from '@/utils/types'

export type PriceChangeDirection = 'down' | 'up'

export type PriceChange = {
    savedPrice: number
    percent: number
    direction: PriceChangeDirection
}

/** Compares the current price with the price at the first save, the price the user decided to wait on. */
export const getPriceChange = ({ price, priceHistory = [] }: SavedProduct): PriceChange | null => {
    const savedPrice = priceHistory[0]?.price

    if (savedPrice === undefined || savedPrice === 0 || savedPrice === price) {
        return null
    }

    return {
        savedPrice,
        percent: ((price - savedPrice) / savedPrice) * 100,
        direction: price < savedPrice ? 'down' : 'up',
    }
}

export const getLastCheckedAt = ({ savedAt, priceHistory = [] }: SavedProduct) => {
    return priceHistory.at(-1)?.checkedAt ?? savedAt
}

export const countPriceDrops = (items: SavedProduct[]) => {
    return items.filter(item => getPriceChange(item)?.direction === 'down').length
}
