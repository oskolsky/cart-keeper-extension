import type { PriceChange } from '@/utils/helpers/price-history'

import { HeaderPriceNotice } from './components/header-price-notice'
import { HeaderSaveButton } from './components/header-save-button'

type HeaderProps = {
    savedProductsCount: number
    currentProductCurrency: string
    currentProductPriceChange: PriceChange | null
    canSave: boolean
    isCurrentProductSaved: boolean
    onSaveProduct: () => Promise<void>
}

export const Header = ({
    savedProductsCount,
    currentProductCurrency,
    currentProductPriceChange,
    canSave,
    isCurrentProductSaved,
    onSaveProduct,
}: HeaderProps) => {
    return (
        <div className="sticky top-0 z-20 bg-white px-5">
            <div className="flex items-center justify-between py-5">
                <div className="flex min-w-0 items-center gap-3">
                    <img src="icons/128.png" alt="" className="size-9 shrink-0" />
                    <div className="min-w-0">
                        <div className="truncate text-base leading-5 font-semibold text-gray-900">Cart Keeper</div>
                        <div className="truncate text-[11px] leading-4 font-medium tracking-wide text-gray-400 uppercase">
                            {getSavedProductsLabel(savedProductsCount)}
                        </div>
                    </div>
                </div>
                <HeaderSaveButton
                    label={isCurrentProductSaved ? 'Update' : 'Add'}
                    isDisabled={!canSave}
                    onClick={onSaveProduct}
                />
            </div>

            {currentProductPriceChange ? (
                <HeaderPriceNotice priceChange={currentProductPriceChange} currency={currentProductCurrency} />
            ) : null}

            <hr className="border-gray-300" />
        </div>
    )
}

const getSavedProductsLabel = (count: number) => {
    return count === 1 ? 'In your cart · 1 item' : `In your cart · ${count} items`
}
