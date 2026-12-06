import type { Product } from '@/utils/types'

import {
    buildProduct,
    getCanonicalUrl,
    getFirstElementValue,
    getMetaContent,
    matchesAnyHostname,
    parsePriceText,
    toAbsoluteUrl,
} from '../helpers'

const STEAM_DOMAINS = ['store.steampowered.com']

const NAME_SELECTORS = ['.apphub_AppName', '#appHubAppName']
const IMAGE_SELECTORS = ['meta[property="og:image"]', '.game_header_image_full', '.apphub_AppIcon img']
const PRICE_SELECTORS = ['.discount_final_price', '.game_purchase_price', '.discount_original_price']

const PRICE_OPTIONS = { allowFree: true, requireCurrency: false }

export const parseSteamProduct = (): Product | null => {
    if (!matchesAnyHostname(STEAM_DOMAINS) || !/^\/app\/\d+(?:\/|$)/i.test(window.location.pathname)) {
        return null
    }

    return buildProduct({
        name: getName(),
        imageUrl: toAbsoluteUrl(getFirstElementValue(IMAGE_SELECTORS)),
        price: getPrice(),
        url: getCanonicalUrl(),
    })
}

const getName = () => {
    const name = getFirstElementValue(NAME_SELECTORS) || getMetaContent('meta[property="og:title"]') || document.title

    return name.replace(/\s+on\s+Steam$/i, '').trim()
}

const getPrice = () => {
    const purchaseBlocks = Array.from(document.querySelectorAll<HTMLElement>('.game_area_purchase_game'))

    for (const block of purchaseBlocks) {
        const price = parsePriceText(getFirstElementValue(PRICE_SELECTORS, block), PRICE_OPTIONS)

        if (price) {
            return price
        }
    }

    return parsePriceText(document.querySelector('#game_area_purchase')?.textContent ?? '', PRICE_OPTIONS)
}
