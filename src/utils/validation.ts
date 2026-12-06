import type { SavedProduct } from '@/utils/types'

// Saved products

export const parseSavedProduct = (value: unknown): SavedProduct | null => {
    if (!isRecord(value)) {
        return null
    }

    const { name, url, price } = value

    if (!isNonEmptyString(name) || !isNonEmptyString(url) || typeof price !== 'number' || !Number.isFinite(price)) {
        return null
    }

    const origin = getUrlOrigin(url)

    return {
        marketplaceName: readString(value.marketplaceName) || getHostname(origin),
        marketplaceUrl: readString(value.marketplaceUrl) || origin,
        name,
        imageUrl: readString(value.imageUrl),
        price,
        currency: readString(value.currency),
        url,
        savedAt: readString(value.savedAt),
    }
}

export const parseSavedProducts = (value: unknown): SavedProduct[] => {
    if (!Array.isArray(value)) {
        return []
    }

    return value.map(parseSavedProduct).filter(item => item !== null)
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const isNonEmptyString = (value: unknown): value is string => {
    return typeof value === 'string' && value.trim() !== ''
}

const readString = (value: unknown) => {
    return typeof value === 'string' ? value : ''
}

const getUrlOrigin = (url: string) => {
    try {
        return new URL(url).origin
    } catch (error) {
        return ''
    }
}

const getHostname = (origin: string) => {
    return origin.replace(/^https?:\/\//, '').replace(/^www\./, '')
}
