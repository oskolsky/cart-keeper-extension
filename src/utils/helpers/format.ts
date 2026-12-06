const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/

const DAY_MS = 24 * 60 * 60 * 1000

// The popup text is English, so relative dates are too.
const CHECKED_AT_FORMAT = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

const SAVED_AT_FORMAT = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

const SAVED_AT_THIS_YEAR_FORMAT = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })

export const formatPrice = (price: number, currency: string, locale?: string) => {
    if (CURRENCY_CODE_PATTERN.test(currency)) {
        return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(price)
    }

    // Symbols such as "$" or "zł" cannot be passed to Intl, so they are shown as the page had them.
    return currency ? `${currency} ${price.toFixed(2)}` : price.toFixed(2)
}

/** "Oct 2" this year, "Oct 2, 2025" for earlier years. */
export const formatSavedAt = (savedAt: string, now = new Date()) => {
    const date = new Date(savedAt)

    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return date.getFullYear() === now.getFullYear()
        ? SAVED_AT_THIS_YEAR_FORMAT.format(date)
        : SAVED_AT_FORMAT.format(date)
}

/** "−18%" or "+6%". A change below one percent still shows as 1%, so it never reads as no change. */
export const formatPriceChangePercent = (percent: number) => {
    const sign = percent < 0 ? '−' : '+'

    return `${sign}${Math.max(1, Math.round(Math.abs(percent)))}%`
}

/** "today", "yesterday", "3 days ago", counted in calendar days. */
export const formatCheckedAt = (checkedAt: string, now = new Date()) => {
    const date = new Date(checkedAt)

    if (Number.isNaN(date.getTime())) {
        return ''
    }

    const days = Math.round((getStartOfDay(date) - getStartOfDay(now)) / DAY_MS)

    return CHECKED_AT_FORMAT.format(days, 'day')
}

const getStartOfDay = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}
