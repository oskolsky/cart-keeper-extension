import { describe, expect, it } from 'vitest'

import { formatCheckedAt, formatPrice, formatPriceChangePercent, formatSavedAt } from './format'

describe('formatPrice', () => {
    it('formats ISO currency codes with Intl', () => {
        expect(formatPrice(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
        expect(formatPrice(1500, 'JPY', 'en-US')).toBe('¥1,500')
    })

    it('puts a currency symbol from the page before the amount', () => {
        expect(formatPrice(12, 'zł')).toBe('zł 12.00')
    })

    it('shows the amount alone without a currency', () => {
        expect(formatPrice(0, '')).toBe('0.00')
    })
})

describe('formatSavedAt', () => {
    it('returns an empty string for a broken date', () => {
        expect(formatSavedAt('')).toBe('')
        expect(formatSavedAt('yesterday')).toBe('')
    })
})

describe('formatPriceChangePercent', () => {
    it('rounds and signs the change', () => {
        expect(formatPriceChangePercent(-17.5)).toBe('−18%')
        expect(formatPriceChangePercent(6.25)).toBe('+6%')
    })

    it('shows a change below one percent as 1%', () => {
        expect(formatPriceChangePercent(-0.2)).toBe('−1%')
    })
})

describe('formatCheckedAt', () => {
    const now = new Date(2026, 11, 6, 9, 0)

    it('counts calendar days', () => {
        expect(formatCheckedAt(new Date(2026, 11, 6, 1, 0).toISOString(), now)).toBe('today')
        expect(formatCheckedAt(new Date(2026, 11, 5, 23, 0).toISOString(), now)).toBe('yesterday')
        expect(formatCheckedAt(new Date(2026, 11, 3, 12, 0).toISOString(), now)).toBe('3 days ago')
    })

    it('returns an empty string for a broken date', () => {
        expect(formatCheckedAt('', now)).toBe('')
    })
})
