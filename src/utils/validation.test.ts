import { describe, expect, it } from 'vitest'

import { parseSavedProduct, parseSavedProducts } from './validation'

const VALID_ITEM = {
    marketplaceName: 'shop.test',
    marketplaceUrl: 'https://shop.test',
    name: 'Lamp',
    imageUrl: 'https://shop.test/lamp.jpg',
    price: 12.5,
    currency: 'EUR',
    url: 'https://shop.test/lamp',
    savedAt: '2026-04-17T10:00:00.000Z',
}

describe('parseSavedProduct', () => {
    it('keeps a valid item as is', () => {
        expect(parseSavedProduct(VALID_ITEM)).toEqual(VALID_ITEM)
    })

    it('fills missing optional fields, taking the store from the product URL', () => {
        expect(parseSavedProduct({ name: 'Lamp', price: 3, url: 'https://www.shop.test/lamp' })).toEqual({
            marketplaceName: 'shop.test',
            marketplaceUrl: 'https://www.shop.test',
            name: 'Lamp',
            imageUrl: '',
            price: 3,
            currency: '',
            url: 'https://www.shop.test/lamp',
            savedAt: '',
        })
    })

    it('drops an item without a name, a URL or a numeric price', () => {
        expect(parseSavedProduct({ ...VALID_ITEM, name: ' ' })).toBeNull()
        expect(parseSavedProduct({ ...VALID_ITEM, url: undefined })).toBeNull()
        expect(parseSavedProduct({ ...VALID_ITEM, price: '12.5' })).toBeNull()
        expect(parseSavedProduct({ ...VALID_ITEM, price: Number.NaN })).toBeNull()
    })
})

describe('parseSavedProducts', () => {
    it('returns an empty list for data that is not a list', () => {
        expect(parseSavedProducts(undefined)).toEqual([])
        expect(parseSavedProducts({ items: [] })).toEqual([])
    })

    it('skips broken items and keeps the rest', () => {
        expect(parseSavedProducts([VALID_ITEM, null, 'x', { name: 'No price' }])).toEqual([VALID_ITEM])
    })
})
