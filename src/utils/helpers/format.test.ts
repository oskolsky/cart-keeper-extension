import { describe, expect, it } from 'vitest'

import { formatPrice, formatSavedAt } from './format'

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
