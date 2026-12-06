import { useSinglePress } from '@/utils/hooks/use-single-press'

type HeaderSaveButtonProps = {
    label: string
    isDisabled: boolean
    onSave: () => Promise<void>
}

export const HeaderSaveButton = ({ label, isDisabled, onSave }: HeaderSaveButtonProps) => {
    const handleSave = useSinglePress(onSave)

    return (
        <button
            type="button"
            className="flex h-9 cursor-pointer items-center justify-center rounded-lg bg-accent p-3 font-semibold text-white hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300"
            disabled={isDisabled}
            onClick={handleSave}
        >
            {label}
        </button>
    )
}
