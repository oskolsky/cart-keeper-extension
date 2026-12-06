import { formatPrice, formatSavedAt } from '@/utils/helpers/format'
import type { PriceChangeDirection } from '@/utils/helpers/price-history'
import type { PriceHistoryPoint } from '@/utils/types'

type SavedProductsListItemPriceHistoryProps = {
    points: PriceHistoryPoint[]
    currency: string
    direction: PriceChangeDirection
}

// The popup has a fixed width, so the chart is drawn at its real size and the end dot stays round.
const CHART_WIDTH = 290
const CHART_HEIGHT = 40
const CHART_PADDING = 4

export const SavedProductsListItemPriceHistory = ({
    points,
    currency,
    direction,
}: SavedProductsListItemPriceHistoryProps) => {
    const chartPoints = getChartPoints(points)
    const lastChartPoint = chartPoints.at(-1)
    const newestFirstPoints = points.map((point, index) => ({ point, isSavedPrice: index === 0 })).reverse()

    return (
        <div className="mt-3 rounded-lg bg-gray-50 px-3 pt-3 pb-2">
            <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className={`h-auto w-full ${direction === 'down' ? 'text-price-down' : 'text-price-up'}`}
                aria-hidden="true"
            >
                <path
                    d={buildStepPath(chartPoints)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinejoin="round"
                />
                {lastChartPoint ? (
                    <circle cx={lastChartPoint.x} cy={lastChartPoint.y} r={3} fill="currentColor" />
                ) : null}
            </svg>

            <ul className="mt-2 divide-y divide-gray-200 text-xs">
                {newestFirstPoints.map(({ point, isSavedPrice }, index) => (
                    <li key={`price-point-${point.checkedAt}-${index}`} className="flex justify-between py-1.5">
                        <span className="text-gray-500">
                            {formatSavedAt(point.checkedAt)}
                            {isSavedPrice ? <span className="text-gray-400"> · when saved</span> : null}
                        </span>
                        <span className="font-medium text-gray-700">{formatPrice(point.price, currency)}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

type ChartPoint = {
    x: number
    y: number
}

/** Places points by date, so long quiet periods look long. A higher price is higher on the chart. */
const getChartPoints = (points: PriceHistoryPoint[]): ChartPoint[] => {
    const times = points.map(point => new Date(point.checkedAt).getTime())
    const prices = points.map(point => point.price)
    const firstTime = Math.min(...times)
    const timeRange = Math.max(...times) - firstTime || 1
    const minPrice = Math.min(...prices)
    const priceRange = Math.max(...prices) - minPrice || 1
    const drawableWidth = CHART_WIDTH - CHART_PADDING * 2
    const drawableHeight = CHART_HEIGHT - CHART_PADDING * 2

    return points.map((point, index) => ({
        x: CHART_PADDING + ((times[index] - firstTime) / timeRange) * drawableWidth,
        y: CHART_PADDING + drawableHeight - ((point.price - minPrice) / priceRange) * drawableHeight,
    }))
}

// A price holds until the next check, so the line steps instead of sloping.
const buildStepPath = (points: ChartPoint[]) => {
    return points
        .map((point, index) => (index === 0 ? `M ${point.x} ${point.y}` : `H ${point.x} V ${point.y}`))
        .join(' ')
}
