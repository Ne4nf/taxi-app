'use client'

import { useReducer, useCallback } from 'react'
import type { BookingState, Location } from '@/lib/types'
import { BookingStep } from '@/lib/types'
import { calculateDistance } from '@/lib/distance'
import { PRICE_PER_KM, MINIMUM_FARE } from '@/lib/types'

type StateAction =
  | { type: 'SET_PICKUP'; payload: Location }
  | { type: 'SET_DROPOFF'; payload: Location }
  | { type: 'CALCULATE_PRICE' }
  | { type: 'START_SEARCH' }
  | { type: 'CONFIRM_BOOKING'; payload: { reference: string } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESET' }

const initialState: BookingState = {
  step: BookingStep.INPUT,
  pickup: null,
  dropoff: null,
  distance_km: null,
  estimated_price_vnd: null,
  booking_reference: null,
  error: null,
}

function bookingReducer(state: BookingState, action: StateAction): BookingState {
  switch (action.type) {
    case 'SET_PICKUP':
      return {
        ...state,
        pickup: action.payload,
        error: null,
      }

    case 'SET_DROPOFF':
      return {
        ...state,
        dropoff: action.payload,
        error: null,
      }

    case 'CALCULATE_PRICE':
      if (!state.pickup || !state.dropoff) {
        return state
      }

      // Validate pickup and dropoff are different
      if (state.pickup.address === state.dropoff.address) {
        return {
          ...state,
          step: BookingStep.ERROR,
          error: 'Pickup and drop-off must be different locations',
          distance_km: null,
          estimated_price_vnd: null,
        }
      }

      const distance_km = calculateDistance(state.pickup, state.dropoff)

      if (distance_km === 0) {
        return {
          ...state,
          step: BookingStep.ERROR,
          error: 'Locations are too close. Please choose different locations.',
          distance_km: null,
          estimated_price_vnd: null,
        }
      }

      const estimated_price_vnd = Math.max(
        Math.round(distance_km * PRICE_PER_KM),
        MINIMUM_FARE
      )

      return {
        ...state,
        distance_km,
        estimated_price_vnd,
        error: null,
      }

    case 'START_SEARCH':
      return {
        ...state,
        step: BookingStep.SEARCHING,
        error: null,
      }

    case 'CONFIRM_BOOKING':
      return {
        ...state,
        step: BookingStep.CONFIRMED,
        booking_reference: action.payload.reference,
        error: null,
      }

    case 'SET_ERROR':
      return {
        ...state,
        step: BookingStep.ERROR,
        error: action.payload,
      }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

export function useBookingState() {
  const [state, dispatch] = useReducer(bookingReducer, initialState)

  const setPickup = useCallback((location: Location | null) => {
    if (!location) return
    dispatch({ type: 'SET_PICKUP', payload: location })
  }, [])

  const setDropoff = useCallback((location: Location | null) => {
    if (!location) return
    dispatch({ type: 'SET_DROPOFF', payload: location })
  }, [])

  const calculatePrice = useCallback(() => {
    dispatch({ type: 'CALCULATE_PRICE' })
  }, [])

  const startSearch = useCallback(() => {
    dispatch({ type: 'START_SEARCH' })
  }, [])

  const confirmBooking = useCallback((reference: string) => {
    dispatch({ type: 'CONFIRM_BOOKING', payload: { reference } })
  }, [])

  const setError = useCallback((error: string) => {
    dispatch({ type: 'SET_ERROR', payload: error })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  return {
    state,
    setPickup,
    setDropoff,
    calculatePrice,
    startSearch,
    confirmBooking,
    setError,
    reset,
    dispatch,
  }
}
