import { ShoppingBasketIcon } from 'lucide-react'

import { useSinglePress } from '@/utils/hooks/use-single-press'

type HeaderSaveButtonProps = {
    label: string
    isDisabled: boolean
    onClick: () => Promise<void>
}

export const HeaderSaveButton = ({ label, isDisabled, onClick }: HeaderSaveButtonProps) => {
    const handleSave = useSinglePress(onClick)

    return (
        <button
            type="button"
            className="flex h-9 cursor-pointer items-center justify-center gap-x-2 rounded-lg bg-accent p-3 font-semibold text-white hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300"
            disabled={isDisabled}
            onClick={handleSave}
        >
            <ShoppingBasketIcon size={20} aria-hidden="true" />
            {label}
        </button>
    )
}
