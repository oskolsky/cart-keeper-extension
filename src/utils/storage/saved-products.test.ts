import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Product } from '@/utils/types'

import { addSavedProduct, getSavedProducts, removeSavedProduct } from './saved-products'

let storedData: Record<string, unknown> = {}

const createProduct = (url: string): Product => ({
    marketplaceName: 'shop.test',
    marketplaceUrl: 'https://shop.test',
    name: url,
    imageUrl: 'https://shop.test/image.jpg',
    price: 10,
    currency: 'USD',
    url,
})

beforeEach(() => {
    storedData = {}

    vi.stubGlobal('chrome', {
        storage: {
            local: {
                get: vi.fn(async (key: string) => ({ [key]: storedData[key] })),
                set: vi.fn(async (items: Record<string, unknown>) => {
                    // Slower writes make an unqueued read-modify-write lose data.
                    await new Promise(resolve => setTimeout(resolve, 5))
                    storedData = { ...storedData, ...items }
                }),
            },
        },
    })
})

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('getSavedProducts', () => {
    it('reads the list from the key earlier versions used', async () => {
        storedData.favorites = [{ ...createProduct('https://shop.test/a'), savedAt: '2026-01-01T00:00:00.000Z' }]

        expect(await getSavedProducts()).toHaveLength(1)
    })

    it('returns an empty list for broken data', async () => {
        storedData.favorites = 'broken'

        expect(await getSavedProducts()).toEqual([])
    })
})

describe('addSavedProduct', () => {
    it('puts the product on top and replaces an earlier save of the same product', async () => {
        await addSavedProduct(createProduct('https://shop.test/a'))
        await addSavedProduct(createProduct('https://shop.test/b'))
        const items = await addSavedProduct(createProduct('https://shop.test/a?utm_source=mail'))

        expect(items.map(item => item.url)).toEqual(['https://shop.test/a', 'https://shop.test/b'])
    })

    it('keeps every product when several are saved at once', async () => {
        await Promise.all([
            addSavedProduct(createProduct('https://shop.test/a')),
            addSavedProduct(createProduct('https://shop.test/b')),
            addSavedProduct(createProduct('https://shop.test/c')),
        ])

        expect((await getSavedProducts()).map(item => item.url)).toEqual([
            'https://shop.test/c',
            'https://shop.test/b',
            'https://shop.test/a',
        ])
    })
})

describe('removeSavedProduct', () => {
    it('removes the product even when the URL has tracking params', async () => {
        await addSavedProduct(createProduct('https://shop.test/a'))

        expect(await removeSavedProduct('https://shop.test/a?gclid=1')).toEqual([])
    })

    it('does not bring back a product removed while another one is being saved', async () => {
        await addSavedProduct(createProduct('https://shop.test/a'))
        await Promise.all([
            addSavedProduct(createProduct('https://shop.test/b')),
            removeSavedProduct('https://shop.test/a'),
        ])

        expect((await getSavedProducts()).map(item => item.url)).toEqual(['https://shop.test/b'])
    })
})
