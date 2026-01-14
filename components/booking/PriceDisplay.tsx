'use client'

import { formatVND } from '@/lib/types'

interface PriceDisplayProps {
  price: number | null
  distance: number | null
}

export function PriceDisplay({ price, distance }: PriceDisplayProps) {
  if (price === null || distance === null) {
    return (
      <div className="text-center text-gray-500 py-4">
        Enter pickup and drop-off locations to see price
      </div>
    )
  }

  const isLongTrip = distance > 100
  const isExpensive = price > 1000000

  return (
    <div className="text-center py-4">
      <div className="text-4xl font-bold text-gray-900 mb-2">
        {formatVND(price)}
      </div>
      <div className="text-lg text-gray-600 mb-4">
        {distance.toFixed(1)} km
      </div>
      {(isLongTrip || isExpensive) && (
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            {isLongTrip && 'This is a long trip. '}
            {isExpensive && 'This is an expensive fare. '}
            Please confirm before booking.
          </p>
        </div>
      )}
    </div>
  )
}
