import { describe, expect, it } from 'vitest'

import { buildImageUrl } from './wildberries'

describe('buildImageUrl', () => {
    it('builds the CDN image URL for the product volume', () => {
        expect(buildImageUrl('14200345')).toBe(
            'https://basket-01.wbbasket.ru/vol142/part14200/14200345/images/big/1.webp',
        )
        expect(buildImageUrl('254123456')).toBe(
            'https://basket-16.wbbasket.ru/vol2541/part254123/254123456/images/big/1.webp',
        )
    })

    it('uses the next host for volumes above the known limits', () => {
        expect(buildImageUrl('500000000')).toBe(
            'https://basket-24.wbbasket.ru/vol5000/part500000/500000000/images/big/1.webp',
        )
    })

    it('returns an empty string for an id too short to have a volume', () => {
        expect(buildImageUrl('12345')).toBe('')
    })
})
