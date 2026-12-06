const TRACKING_PARAM_NAMES = new Set([
    '_x_sessn_id',
    'ab_scene',
    'enable_vqr',
    'fbclid',
    'freesia_scene',
    'gbraid',
    'gclid',
    'mc_cid',
    'mc_eid',
    'msclkid',
    'refer_page_el_sn',
    'refer_page_id',
    'refer_page_name',
    'refer_page_sn',
    'spec_gallery_id',
    'top_gallery_url',
    'wbraid',
])

const TRACKING_PARAM_PREFIXES = ['utm_', '_oak_', 'refer_']

const UTM_SOURCE = 'cart_keeper_extension'

// Normalizing

/** Drops tracking params and the hash and sorts the rest, so one product always gets one URL. */
export const normalizeProductUrl = (url: string) => {
    try {
        const normalizedUrl = new URL(url)
        const trackingParamNames = Array.from(normalizedUrl.searchParams.keys()).filter(isTrackingParam)

        trackingParamNames.forEach(name => {
            normalizedUrl.searchParams.delete(name)
        })

        normalizedUrl.hash = ''
        normalizedUrl.searchParams.sort()

        return normalizedUrl.toString()
    } catch (error) {
        return url
    }
}

export const isSameProductUrl = (firstUrl: string, secondUrl: string) => {
    return normalizeProductUrl(firstUrl) === normalizeProductUrl(secondUrl)
}

// Building

export const buildTrackedProductUrl = (url: string) => {
    try {
        const trackedUrl = new URL(normalizeProductUrl(url))
        trackedUrl.searchParams.set('utm_source', UTM_SOURCE)

        return trackedUrl.toString()
    } catch (error) {
        const separator = url.includes('?') ? '&' : '?'

        return `${url}${separator}utm_source=${UTM_SOURCE}`
    }
}

const isTrackingParam = (name: string) => {
    const normalizedName = name.toLowerCase()

    return (
        TRACKING_PARAM_PREFIXES.some(prefix => normalizedName.startsWith(prefix)) ||
        TRACKING_PARAM_NAMES.has(normalizedName)
    )
}
