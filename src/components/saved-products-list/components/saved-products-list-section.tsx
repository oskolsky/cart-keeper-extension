import { type ReactNode, useState } from 'react'

import { ArrowDownIcon, ChevronDownIcon, ChevronRightIcon } from 'lucide-react'

type SavedProductsListSectionProps = {
    children: ReactNode
    title: string
    count: number
    openRequestId: number
    priceDropsCount: number
}

export const SavedProductsListSection = ({
    children,
    title,
    count,
    openRequestId,
    priceDropsCount,
}: SavedProductsListSectionProps) => {
    const [handledOpenRequestId, setHandledOpenRequestId] = useState(openRequestId)
    const [isExpanded, setIsExpanded] = useState(openRequestId > 0)

    const ChevronIconComponent = isExpanded ? ChevronDownIcon : ChevronRightIcon

    // Opening on a new request is derived during render instead of an effect, so there is no extra closed frame.
    if (openRequestId !== handledOpenRequestId) {
        setHandledOpenRequestId(openRequestId)

        if (openRequestId > 0) {
            setIsExpanded(true)
        }
    }

    const handleToggleExpanded = () => {
        setIsExpanded(currentValue => !currentValue)
    }

    return (
        <>
            <button
                type="button"
                className="sticky top-0 z-10 flex w-full cursor-pointer items-center justify-between border-b border-gray-300 bg-white py-3 text-left text-gray-500 last:border-b-0 hover:text-gray-700"
                aria-expanded={isExpanded}
                onClick={handleToggleExpanded}
            >
                <div className="flex min-w-0 items-center gap-2 text-xs font-semibold tracking-wide uppercase">
                    <ChevronIconComponent size={14} strokeWidth={2.4} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    {priceDropsCount > 0 ? (
                        <span
                            className="flex items-center gap-0.5 rounded-full bg-price-down-surface px-1.5 py-0.5 text-[10px] leading-3 font-semibold text-price-down"
                            aria-label={`${priceDropsCount} cheaper`}
                        >
                            <ArrowDownIcon size={10} strokeWidth={3} aria-hidden="true" />
                            {priceDropsCount}
                        </span>
                    ) : null}
                    <span className="text-xs font-semibold">{count}</span>
                </div>
            </button>
            {isExpanded ? <div>{children}</div> : null}
        </>
    )
}
