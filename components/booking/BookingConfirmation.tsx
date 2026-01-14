'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatVND } from '@/lib/types'
import type { BookingRequest } from '@/lib/types'

interface BookingConfirmationProps {
  booking: BookingRequest
  onReset: () => void
}

export function BookingConfirmation({ booking, onReset }: BookingConfirmationProps) {
  return (
    <Card className="max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="inline-block bg-green-100 text-green-800 rounded-full p-3 mb-4">
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Booking Confirmed!
        </h2>
        <p className="text-gray-600">Your ride has been booked</p>
      </div>

      <div className="space-y-4 mb-6">
        <div className="flex justify-between items-center pb-3 border-b">
          <span className="text-gray-600">Booking Reference</span>
          <span className="font-semibold text-gray-900">{booking.id}</span>
        </div>

        <div className="pb-3 border-b">
          <div className="text-gray-600 mb-1">Pickup</div>
          <div className="font-medium text-gray-900">{booking.pickup.address}</div>
        </div>

        <div className="pb-3 border-b">
          <div className="text-gray-600 mb-1">Drop-off</div>
          <div className="font-medium text-gray-900">{booking.dropoff.address}</div>
        </div>

        <div className="flex justify-between items-center pb-3 border-b">
          <span className="text-gray-600">Distance</span>
          <span className="font-semibold text-gray-900">
            {booking.distance_km.toFixed(1)} km
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-600">Estimated Price</span>
          <span className="text-2xl font-bold text-blue-600">
            {formatVND(booking.estimated_price_vnd)}
          </span>
        </div>
      </div>

      <Button onClick={onReset}>Book Another Ride</Button>
    </Card>
  )
}
