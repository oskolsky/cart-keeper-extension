import type { BackgroundMessage, ContentScriptMessage, ProductStatusResponse } from '@/utils/types'

const COLOR_ICON_PATHS = {
    16: 'icons/16.png',
    48: 'icons/48.png',
    128: 'icons/128.png',
}

const GRAY_ICON_PATHS = {
    16: 'icons/16-gray.png',
    48: 'icons/48-gray.png',
    128: 'icons/128-gray.png',
}

const STATUS_MESSAGE: ContentScriptMessage = { type: 'GET_PRODUCT_STATUS' }

// Reading lastError marks it as handled, so a tab closed in the meantime does not log "Unchecked runtime.lastError".
const ignoreLastError = () => {
    void chrome.runtime.lastError
}

const setActionState = (tabId: number, canSave: boolean) => {
    chrome.action.setTitle(
        { tabId, title: canSave ? 'Save product with Cart Keeper' : 'Open Cart Keeper' },
        ignoreLastError,
    )
    chrome.action.setIcon({ tabId, path: canSave ? COLOR_ICON_PATHS : GRAY_ICON_PATHS }, ignoreLastError)
}

const requestProductStatus = (tabId: number) => {
    chrome.tabs.get(tabId, tab => {
        if (chrome.runtime.lastError || tab.status !== 'complete') {
            return
        }

        chrome.tabs.sendMessage(tabId, STATUS_MESSAGE, (response?: ProductStatusResponse) => {
            // No content script on this page (browser pages, the Web Store, tabs opened before install).
            if (chrome.runtime.lastError) {
                setActionState(tabId, false)

                return
            }

            setActionState(tabId, Boolean(response?.canSave))
        })
    })
}

chrome.tabs.onActivated.addListener(({ tabId }) => {
    requestProductStatus(tabId)
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
        setActionState(tabId, false)

        return
    }

    if (changeInfo.status === 'complete') {
        requestProductStatus(tabId)
    }
})

chrome.runtime.onMessage.addListener((message: BackgroundMessage, sender) => {
    if (message.type !== 'PRODUCT_STATUS_CHANGED' || !sender.tab?.id) {
        return
    }

    setActionState(sender.tab.id, message.canSave)
})
