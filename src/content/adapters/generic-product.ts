import type { Product } from '@/utils/types'

import { buildProduct, getFirstParsedPrice, getMetaContent, getMetaParsedPrice, toAbsoluteUrl } from './helpers'

const BUY_BUTTON_TEXTS = [
    'add to cart',
    'add to basket',
    'buy now',
    'buy',
    'checkout',
    'в корзину',
    'добавить в корзину',
    'купить',
    'pirkt',
    'pievienot grozam',
    'osta',
    'lisa ostukorvi',
    'in den warenkorb',
    'kaufen',
    'ajouter au panier',
]

// Shopify and some other platforms put the price into Twitter card data.
const META_PRICE_AMOUNT_SELECTORS = [
    'meta[property="product:price:amount"]',
    'meta[property="og:price:amount"]',
    'meta[name="twitter:data1"]',
]

const PRICE_SELECTORS = [
    '[class*="price" i]',
    '[id*="price" i]',
    '[data-testid*="price" i]',
    '[data-test*="price" i]',
    '[aria-label*="price" i]',
]

const IMAGE_SELECTORS = [
    'main img',
    '[role="main"] img',
    'section[aria-label*="image" i] img',
    'img[aria-label*="goods image" i]',
    'img[class*="product" i]',
    'img[class*="part" i]',
    'img[class*="listing-inline-image" i]',
    'img[id*="inlineimg" i]',
]

const MIN_PRODUCT_IMAGE_AREA = 10000

/** Heuristic for pages without structured data: a buy button, a title, an image and a price with a currency. */
export const parseGenericProduct = (): Product | null => {
    if (!hasBuyButton()) {
        return null
    }

    const price = getPrice()

    if (!price?.currency) {
        return null
    }

    return buildProduct({
        name: getProductName(),
        imageUrl: getProductImageUrl(),
        price,
    })
}

const hasBuyButton = () => {
    const actions = Array.from(document.querySelectorAll<HTMLElement>('button, [role="button"], input[type="submit"]'))

    return actions.some(action => {
        const text = (action.textContent || action.getAttribute('value') || action.getAttribute('aria-label') || '')
            .trim()
            .toLowerCase()

        return BUY_BUTTON_TEXTS.some(buyText => text.includes(buyText))
    })
}

const getPrice = () => {
    const metaPrice = getMetaParsedPrice(META_PRICE_AMOUNT_SELECTORS)

    // A meta price without a currency is not enough, so the price on the page gets a chance.
    return metaPrice?.currency ? metaPrice : getFirstParsedPrice(PRICE_SELECTORS)
}

const getProductName = () => {
    const name =
        document.querySelector('main h1')?.textContent?.trim() ||
        document.querySelector('h1')?.textContent?.trim() ||
        document.querySelector('section[aria-label*="more information for" i]')?.getAttribute('aria-label')?.trim() ||
        getMetaContent('meta[property="og:title"]') ||
        getMetaContent('meta[name="twitter:title"]') ||
        document.title.trim()

    return name.replace(/^more information for\s+/i, '').trim()
}

const getProductImageUrl = () => {
    const metaImageUrl = getMetaContent('meta[property="og:image"]') || getMetaContent('meta[name="twitter:image"]')

    if (metaImageUrl) {
        return toAbsoluteUrl(metaImageUrl)
    }

    const images = IMAGE_SELECTORS.flatMap(selector =>
        Array.from(document.querySelectorAll<HTMLImageElement>(selector)),
    )
        .map(image => ({ image, area: getImageArea(image) }))
        .filter(({ image, area }) => isLikelyProductImage(image, area))
        .sort((first, second) => second.area - first.area)

    return toAbsoluteUrl(images[0] ? getImageSource(images[0].image) : '')
}

const getImageArea = (image: HTMLImageElement) => {
    return (
        (image.naturalWidth || image.width || image.clientWidth) *
        (image.naturalHeight || image.height || image.clientHeight)
    )
}

const getImageSource = (image: HTMLImageElement) => {
    const loadedUrl = image.currentSrc || image.src

    if (loadedUrl && !loadedUrl.startsWith('data:image')) {
        return loadedUrl
    }

    return image.dataset.src || loadedUrl
}

const isLikelyProductImage = (image: HTMLImageElement, area: number) => {
    const src = getImageSource(image)
    const alt = image.alt.toLowerCase()
    const ariaLabel = image.getAttribute('aria-label')?.toLowerCase() ?? ''
    const className = image.className.toString().toLowerCase()
    const id = image.id.toLowerCase()
    const hasProductImageHint =
        ariaLabel.includes('goods image') ||
        className.includes('product') ||
        className.includes('part') ||
        className.includes('listing-inline-image') ||
        id.includes('inlineimg') ||
        src.includes('/product/') ||
        src.includes('/info/')

    return (
        Boolean(src) &&
        !src.endsWith('.svg') &&
        !src.includes('transpurple') &&
        !src.includes('clear') &&
        !src.includes('logo') &&
        !src.includes('arrow') &&
        !alt.includes('logo') &&
        !src.startsWith('data:image') &&
        (area >= MIN_PRODUCT_IMAGE_AREA || hasProductImageHint)
    )
}
