import type { ContentScriptMessage, GetProductResponse, Product } from '@/utils/types'

export const getActiveTabProduct = async (): Promise<Product | null> => {
    // The popup also runs on the Vite dev server, where there is no extension API.
    if (typeof chrome === 'undefined' || !chrome.tabs) {
        return null
    }

    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

        if (!tab?.id) {
            return null
        }

        const message: ContentScriptMessage = { type: 'GET_PRODUCT' }
        const response: GetProductResponse | undefined = await chrome.tabs.sendMessage(tab.id, message)

        return response?.product ?? null
    } catch (error) {
        // Expected on pages without the content script: browser pages, the Web Store, tabs opened before install.
        return null
    }
}
