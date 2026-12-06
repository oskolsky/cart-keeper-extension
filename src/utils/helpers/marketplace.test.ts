import { describe, expect, it } from 'vitest'

import type { SavedProduct } from '@/utils/types'

import { groupSavedProductsByMarketplace } from './marketplace'

const createSavedProduct = (marketplaceName: string, url: string): SavedProduct => ({
    marketplaceName,
    marketplaceUrl: `https://${marketplaceName}`,
    name: url,
    imageUrl: '',
    price: 1,
    currency: 'USD',
    url,
    savedAt: '2026-01-01T00:00:00.000Z',
})

describe('groupSavedProductsByMarketplace', () => {
    it('groups items by store in the order of their first item and keeps item order', () => {
        const groups = groupSavedProductsByMarketplace([
            createSavedProduct('b.test', 'b1'),
            createSavedProduct('a.test', 'a1'),
            createSavedProduct('b.test', 'b2'),
        ])

        expect(groups.map(group => group.marketplaceName)).toEqual(['b.test', 'a.test'])
        expect(groups[0].items.map(item => item.url)).toEqual(['b1', 'b2'])
        expect(groups[0].key).toBe('b.test:https://b.test')
    })
})
