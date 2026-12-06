// Product

export type Product = {
    marketplaceName: string
    marketplaceUrl: string
    name: string
    imageUrl: string
    price: number
    currency: string
    url: string
}

export type PriceHistoryPoint = {
    price: number
    checkedAt: string
}

export type SavedProduct = Product & {
    savedAt: string
    priceHistory?: PriceHistoryPoint[]
}

// Messages

export type ContentScriptMessage = { type: 'GET_PRODUCT' } | { type: 'GET_PRODUCT_STATUS' }

export type BackgroundMessage = {
    type: 'PRODUCT_STATUS_CHANGED'
    canSave: boolean
}

export type GetProductResponse = {
    product: Product | null
}

export type ProductStatusResponse = {
    canSave: boolean
}
