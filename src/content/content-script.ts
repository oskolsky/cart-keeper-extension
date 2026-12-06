import type { BackgroundMessage, ContentScriptMessage, GetProductResponse, ProductStatusResponse } from '@/utils/types'

import { parseProductFromPage } from './adapters'

const STATUS_CHECK_DEBOUNCE_MS = 300

// Pages that change the DOM nonstop (carousels, countdowns) would otherwise postpone the check forever.
const STATUS_CHECK_MAX_WAIT_MS = 2000

// The status the service worker last got from this page, so unchanged results are not sent again.
let lastReportedCanSave: boolean | null = null
let debounceTimer: number | undefined
let maxWaitTimer: number | undefined

const observer = new MutationObserver(() => {
    scheduleProductStatusCheck()
})

const scheduleProductStatusCheck = () => {
    window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(reportProductStatus, STATUS_CHECK_DEBOUNCE_MS)
    maxWaitTimer ??= window.setTimeout(reportProductStatus, STATUS_CHECK_MAX_WAIT_MS)
}

const reportProductStatus = () => {
    window.clearTimeout(debounceTimer)
    window.clearTimeout(maxWaitTimer)
    maxWaitTimer = undefined

    // After the extension is reloaded or updated this script is orphaned and can no longer reach the extension.
    if (!chrome.runtime?.id) {
        observer.disconnect()

        return
    }

    const canSave = parseProductFromPage() !== null

    if (canSave === lastReportedCanSave) {
        return
    }

    lastReportedCanSave = canSave

    const message: BackgroundMessage = { type: 'PRODUCT_STATUS_CHANGED', canSave }

    chrome.runtime.sendMessage(message).catch(error => {
        // Send it again on the next check.
        lastReportedCanSave = null
        console.error('Cart Keeper failed to report the product status', error)
    })
}

chrome.runtime.onMessage.addListener((message: ContentScriptMessage, _sender, sendResponse) => {
    if (message.type === 'GET_PRODUCT_STATUS') {
        const canSave = parseProductFromPage() !== null

        // The service worker resets the icon on navigation and asks again, this answer is what it shows now.
        lastReportedCanSave = canSave
        sendResponse({ canSave } satisfies ProductStatusResponse)

        return
    }

    if (message.type === 'GET_PRODUCT') {
        sendResponse({ product: parseProductFromPage() } satisfies GetProductResponse)
    }
})

reportProductStatus()

observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
})
