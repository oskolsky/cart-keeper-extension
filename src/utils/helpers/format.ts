const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/

const SAVED_AT_FORMAT = new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
})

export const formatPrice = (price: number, currency: string, locale?: string) => {
    if (CURRENCY_CODE_PATTERN.test(currency)) {
        return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(price)
    }

    // Symbols such as "$" or "zł" cannot be passed to Intl, so they are shown as the page had them.
    return currency ? `${currency} ${price.toFixed(2)}` : price.toFixed(2)
}

export const formatSavedAt = (savedAt: string) => {
    const date = new Date(savedAt)

    return Number.isNaN(date.getTime()) ? '' : SAVED_AT_FORMAT.format(date)
}
