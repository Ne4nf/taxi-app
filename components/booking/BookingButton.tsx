'use client'

import { Button } from '@/components/ui/button'
import type { BookingState } from '@/lib/types'

interface BookingButtonProps {
  state: BookingState
  onBookClick: () => void
}

export function BookingButton({ state, onBookClick }: BookingButtonProps) {
  const isDisabled =
    !state.pickup ||
    !state.dropoff ||
    state.pickup.address === state.dropoff.address ||
    state.step === 'searching'

  const isLoading = state.step === 'searching'

  return (
    <Button
      onClick={onBookClick}
      disabled={isDisabled}
      className={isLoading ? 'opacity-75 cursor-not-allowed' : ''}
    >
      {isLoading ? 'Booking...' : 'Book Now'}
    </Button>
  )
}
