import { useEffect, useState } from 'react'

import { Footer } from '@/components/footer'
import { Header } from '@/components/header/header'
import { Loader } from '@/components/loader'
import { type OpenGroupRequest, SavedProductsList } from '@/components/saved-products-list/saved-products-list'
import {
    IS_PRICE_TRACKING_PREVIEW,
    PRICE_TRACKING_PREVIEW_CURRENT_PRODUCT,
    PRICE_TRACKING_PREVIEW_ITEMS,
} from '@/mocks/price-tracking-preview'
import { getActiveTabProduct } from '@/utils/active-tab'
import { getMarketplaceGroupKey } from '@/utils/helpers/marketplace'
import { getPriceChange } from '@/utils/helpers/price-history'
import { isSameProductUrl } from '@/utils/helpers/product-url'
import { addSavedProduct, getSavedProducts, removeSavedProduct } from '@/utils/storage/saved-products'
import type { Product, SavedProduct } from '@/utils/types'

export const App = () => {
    const [currentProduct, setCurrentProduct] = useState<Product | null>(null)
    const [items, setItems] = useState<SavedProduct[]>([])
    const [openGroupRequest, setOpenGroupRequest] = useState<OpenGroupRequest | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    // TODO: Remove with the price tracking preview, see "Price tracking" in ROADMAP.md.
    const visibleItems = IS_PRICE_TRACKING_PREVIEW ? PRICE_TRACKING_PREVIEW_ITEMS : items
    const visibleCurrentProduct = IS_PRICE_TRACKING_PREVIEW ? PRICE_TRACKING_PREVIEW_CURRENT_PRODUCT : currentProduct

    const currentSavedProduct = visibleCurrentProduct
        ? (visibleItems.find(item => isSameProductUrl(item.url, visibleCurrentProduct.url)) ?? null)
        : null
    const currentProductPriceChange = currentSavedProduct ? getPriceChange(currentSavedProduct) : null

    useEffect(() => {
        let isCancelled = false

        const loadInitialData = async () => {
            try {
                const [savedProducts, activeTabProduct] = await Promise.all([getSavedProducts(), getActiveTabProduct()])

                if (isCancelled) {
                    return
                }

                setItems(savedProducts)
                setCurrentProduct(activeTabProduct)
            } catch (error) {
                console.error('Failed to load saved products', error)
            } finally {
                if (!isCancelled) {
                    setIsLoading(false)
                }
            }
        }

        void loadInitialData()

        return () => {
            isCancelled = true
        }
    }, [])

    const handleSaveProduct = async () => {
        if (!currentProduct) {
            return
        }

        try {
            setItems(await addSavedProduct(currentProduct))
            setOpenGroupRequest(currentRequest => ({
                groupKey: getMarketplaceGroupKey(currentProduct),
                id: (currentRequest?.id ?? 0) + 1,
            }))
        } catch (error) {
            console.error('Failed to save product', error)
        }
    }

    const handleRemoveProduct = async (url: string) => {
        try {
            setItems(await removeSavedProduct(url))
        } catch (error) {
            console.error('Failed to remove product', error)
        }
    }

    return (
        <div className="flex max-h-145 w-94.5 flex-col overflow-hidden bg-white text-gray-900">
            <Header
                savedProductsCount={visibleItems.length}
                currentProductCurrency={visibleCurrentProduct?.currency ?? ''}
                currentProductPriceChange={currentProductPriceChange}
                canSave={visibleCurrentProduct !== null}
                isCurrentProductSaved={currentSavedProduct !== null}
                onSaveProduct={handleSaveProduct}
            />

            {isLoading ? (
                <Loader />
            ) : (
                <div className="min-h-0 overflow-y-auto">
                    <SavedProductsList
                        items={visibleItems}
                        openGroupRequest={openGroupRequest}
                        onRemoveProduct={handleRemoveProduct}
                    />
                </div>
            )}

            <Footer />
        </div>
    )
}
