'use client'

import { useEffect } from 'react'
import { MapView } from './MapView'
import { LocationInput } from './LocationInput'
import { PriceDisplay } from './PriceDisplay'
import { BookingButton } from './BookingButton'
import { SearchingAnimation } from './SearchingAnimation'
import { BookingConfirmation } from './BookingConfirmation'
import { Card } from '@/components/ui/card'
import { useBookingState } from '@/hooks/useBookingState'
import type { BookingRequest } from '@/lib/types'
import { BookingStatus, BookingStep } from '@/lib/types'

export function BookingPageClient() {
  const {
    state,
    setPickup,
    setDropoff,
    calculatePrice,
    startSearch,
    confirmBooking,
    reset,
  } = useBookingState()

  // Auto-calculate price when both locations are set
  useEffect(() => {
    if (state.pickup && state.dropoff) {
      calculatePrice()
    }
  }, [state.pickup, state.dropoff, calculatePrice])

  const handleBookNow = () => {
    startSearch()
  }

  const handleSearchComplete = () => {
    // Generate booking reference and confirm
    const reference = crypto.randomUUID()
    confirmBooking(reference)
  }

  const handleReset = () => {
    reset()
  }

  // Render confirmation state
  if (state.step === BookingStep.CONFIRMED && state.booking_reference) {
    const booking: BookingRequest = {
      id: state.booking_reference,
      pickup: state.pickup!,
      dropoff: state.dropoff!,
      distance_km: state.distance_km!,
      estimated_price_vnd: state.estimated_price_vnd!,
      status: BookingStatus.CONFIRMED,
      created_at: new Date().toISOString(),
    }

    return <BookingConfirmation booking={booking} onReset={handleReset} />
  }

  // Render searching state
  if (state.step === BookingStep.SEARCHING) {
    return <SearchingAnimation onComplete={handleSearchComplete} />
  }

  // Render error state
  if (state.step === BookingStep.ERROR) {
    return (
      <Card className="max-w-md mx-auto">
        <div className="text-center py-8">
          <div className="inline-block bg-red-100 text-red-800 rounded-full p-3 mb-4">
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{state.error}</p>
          <button
            onClick={handleReset}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Try Again
          </button>
        </div>
      </Card>
    )
  }

  // Render main booking form
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Map Section */}
      <Card>
        <MapView
          pickup={state.pickup}
          dropoff={state.dropoff}
        />
      </Card>

      {/* Location Inputs Section */}
      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Where to?</h2>
        <div className="space-y-4">
          <LocationInput
            label="Pickup Location"
            onLocationChange={setPickup}
            placeholder="Enter pickup location"
          />
          <LocationInput
            label="Drop-off Location"
            onLocationChange={setDropoff}
            placeholder="Enter drop-off location"
          />
        </div>
      </Card>

      {/* Price Display Section */}
      {state.distance_km !== null && state.estimated_price_vnd !== null && (
        <Card>
          <PriceDisplay
            price={state.estimated_price_vnd}
            distance={state.distance_km}
          />
        </Card>
      )}

      {/* Book Now Button */}
      <BookingButton state={state} onBookClick={handleBookNow} />
    </div>
  )
}
