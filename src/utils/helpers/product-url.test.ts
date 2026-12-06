import { describe, expect, it } from 'vitest'

import { buildTrackedProductUrl, isSameProductUrl, normalizeProductUrl } from './product-url'

describe('normalizeProductUrl', () => {
    it('removes tracking params and the hash and sorts the remaining params', () => {
        expect(normalizeProductUrl('https://shop.test/p/1?utm_source=x&b=2&gclid=1&a=1&refer_page_id=5#reviews')).toBe(
            'https://shop.test/p/1?a=1&b=2',
        )
    })

    it('matches tracking params regardless of case', () => {
        expect(normalizeProductUrl('https://shop.test/p/1?UTM_Medium=x&FBCLID=y')).toBe('https://shop.test/p/1')
    })

    it('returns an invalid URL unchanged', () => {
        expect(normalizeProductUrl('not a url')).toBe('not a url')
    })
})

describe('isSameProductUrl', () => {
    it('treats URLs that differ only in tracking params and param order as the same product', () => {
        expect(
            isSameProductUrl('https://shop.test/p?id=1&color=red', 'https://shop.test/p?color=red&id=1&utm_x=1'),
        ).toBe(true)
    })

    it('keeps product params that tell products apart', () => {
        expect(isSameProductUrl('https://shop.test/p?id=1', 'https://shop.test/p?id=2')).toBe(false)
    })
})

describe('buildTrackedProductUrl', () => {
    it('replaces the store tracking with the extension utm_source', () => {
        expect(buildTrackedProductUrl('https://shop.test/p/1?utm_source=google&id=3')).toBe(
            'https://shop.test/p/1?id=3&utm_source=cart_keeper_extension',
        )
    })

    it('appends utm_source to a URL it cannot parse', () => {
        expect(buildTrackedProductUrl('/p/1?id=3')).toBe('/p/1?id=3&utm_source=cart_keeper_extension')
    })
})
