import { isSameProductUrl, normalizeProductUrl } from '@/utils/helpers/product-url'
import type { Product, SavedProduct } from '@/utils/types'
import { parseSavedProducts } from '@/utils/validation'

// Earlier versions stored the list under this key, renaming it would hide every saved product.
const STORAGE_KEY = 'favorites'

// Each change reads the list inside the queue, so quick clicks never build on the same old list.
let writeQueue: Promise<unknown> = Promise.resolve()

export const getSavedProducts = async (): Promise<SavedProduct[]> => {
    if (!isStorageAvailable()) {
        return []
    }

    const data = await chrome.storage.local.get(STORAGE_KEY)

    return parseSavedProducts(data[STORAGE_KEY])
}

/** Puts the product on top of the list, replacing an earlier save of the same product. */
export const addSavedProduct = (product: Product) => {
    return updateSavedProducts(items => {
        const url = normalizeProductUrl(product.url)
        const otherItems = items.filter(item => !isSameProductUrl(item.url, url))

        return [{ ...product, url, savedAt: new Date().toISOString() }, ...otherItems]
    })
}

export const removeSavedProduct = (url: string) => {
    return updateSavedProducts(items => {
        return items.filter(item => !isSameProductUrl(item.url, url))
    })
}

const updateSavedProducts = (update: (items: SavedProduct[]) => SavedProduct[]) => {
    const result = writeQueue.then(async () => {
        const items = await getSavedProducts()
        const updatedItems = update(items)

        if (isStorageAvailable()) {
            await chrome.storage.local.set({ [STORAGE_KEY]: updatedItems })
        }

        return updatedItems
    })

    writeQueue = result.catch(() => undefined)

    return result
}

// The popup also runs on the Vite dev server, where there is no extension API.
const isStorageAvailable = () => {
    return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local)
}
