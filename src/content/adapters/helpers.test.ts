import { describe, expect, it } from 'vitest'

import { parseCurrency, parsePriceText, parsePriceValue } from './helpers'

describe('parsePriceValue', () => {
    it('reads decimals with a dot or a comma', () => {
        expect(parsePriceValue('12.99')).toBe(12.99)
        expect(parsePriceValue('12,5')).toBe(12.5)
    })

    it('reads thousands separators in different locales', () => {
        expect(parsePriceValue('$1,299.99')).toBe(1299.99)
        expect(parsePriceValue('1.299,99 €')).toBe(1299.99)
        expect(parsePriceValue('1 299 ₽')).toBe(1299)
        expect(parsePriceValue('12 345,50 zł')).toBe(12345.5)
    })

    it('treats one separator before three digits as a thousands separator', () => {
        expect(parsePriceValue('1,299')).toBe(1299)
        expect(parsePriceValue('1.299')).toBe(1299)
    })

    it('returns null without digits', () => {
        expect(parsePriceValue('Free to Play')).toBeNull()
    })
})

describe('parseCurrency', () => {
    it('prefers longer symbols', () => {
        expect(parseCurrency('R$ 10')).toBe('R$')
        expect(parseCurrency('US$ 10')).toBe('US$')
    })

    it('maps ruble symbols to RUB', () => {
        expect(parseCurrency('1 299 ₽')).toBe('RUB')
        expect(parseCurrency('1 299 руб.')).toBe('RUB')
    })

    it('finds uppercase ISO codes only', () => {
        expect(parseCurrency('12.00 EUR')).toBe('EUR')
        expect(parseCurrency('Try it for 12.00')).toBe('')
    })
})

describe('parsePriceText', () => {
    it('requires a currency by default', () => {
        expect(parsePriceText('12.00')).toBeNull()
        expect(parsePriceText('12.00', { requireCurrency: false })).toEqual({ currency: '', value: 12 })
        expect(parsePriceText('€ 12.00')).toEqual({ currency: '€', value: 12 })
    })

    it('reads free products as zero when allowed', () => {
        expect(parsePriceText('Free to Play', { allowFree: true })).toEqual({ currency: '', value: 0 })
        expect(parsePriceText('Free to Play')).toBeNull()
    })

    it('prefers a real price over the word free', () => {
        expect(parsePriceText('Download free demo, buy for $19.99', { allowFree: true })).toEqual({
            currency: '$',
            value: 19.99,
        })
    })
})
