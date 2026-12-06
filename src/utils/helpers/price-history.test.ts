import { describe, expect, it } from 'vitest'

import type { SavedProduct } from '@/utils/types'

import { countPriceDrops, getLastCheckedAt, getPriceChange } from './price-history'

const createSavedProduct = (price: number, historyPrices: number[]): SavedProduct => ({
    marketplaceName: 'shop.test',
    marketplaceUrl: 'https://shop.test',
    name: 'Lamp',
    imageUrl: '',
    price,
    currency: 'EUR',
    url: 'https://shop.test/lamp',
    savedAt: '2026-01-01T00:00:00.000Z',
    priceHistory: historyPrices.map((historyPrice, index) => ({
        price: historyPrice,
        checkedAt: `2026-01-0${index + 1}T00:00:00.000Z`,
    })),
})

describe('getPriceChange', () => {
    it('compares the current price with the price at the first save', () => {
        expect(getPriceChange(createSavedProduct(80, [100, 120, 80]))).toEqual({
            savedPrice: 100,
            percent: -20,
            direction: 'down',
        })
        expect(getPriceChange(createSavedProduct(110, [100, 110]))?.direction).toBe('up')
    })

    it('returns null without history, without a change or with a free saved price', () => {
        expect(getPriceChange(createSavedProduct(100, []))).toBeNull()
        expect(getPriceChange(createSavedProduct(100, [100, 90, 100]))).toBeNull()
        expect(getPriceChange(createSavedProduct(10, [0, 10]))).toBeNull()
    })
})

describe('getLastCheckedAt', () => {
    it('uses the last history point and falls back to the save date', () => {
        expect(getLastCheckedAt(createSavedProduct(1, [1, 1]))).toBe('2026-01-02T00:00:00.000Z')
        expect(getLastCheckedAt(createSavedProduct(1, []))).toBe('2026-01-01T00:00:00.000Z')
    })
})

describe('countPriceDrops', () => {
    it('counts only products that got cheaper', () => {
        expect(
            countPriceDrops([
                createSavedProduct(80, [100]),
                createSavedProduct(120, [100]),
                createSavedProduct(100, [100]),
            ]),
        ).toBe(1)
    })
})
