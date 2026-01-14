/**
 * Booking API Contracts
 *
 * TypeScript interfaces and Zod schemas for the Passenger Booking Interface MVP.
 * This file defines the contract between frontend components and business logic.
 *
 * Feature: 001-passenger-booking-mvp
 * Generated: 2026-01-14
 */

import { z } from 'zod'

// ============================================================================
// ENUMS
// ============================================================================

/**
 * Booking status enum
 */
export enum BookingStatus {
  PENDING = 'pending',
  SEARCHING = 'searching',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

/**
 * Booking step enum for client-side state machine
 */
export enum BookingStep {
  INPUT = 'input',
  SEARCHING = 'searching',
  CONFIRMED = 'confirmed',
  ERROR = 'error',
}

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Represents a geographic location with address information
 */
export interface Location {
  /** Human-readable address (e.g., "1 Hoang Minh Thong, Hanoi") */
  address: string
  /** Decimal latitude (-90 to 90) */
  latitude: number
  /** Decimal longitude (-180 to 180) */
  longitude: number
  /** Full formatted address from geocoding service (optional) */
  display_name?: string
}

/**
 * Represents a booking request with all required information
 */
export interface BookingRequest {
  /** Unique booking reference (UUID format) */
  id: string
  /** Pickup location */
  pickup: Location
  /** Drop-off location */
  dropoff: Location
  /** Distance between locations in kilometers */
  distance_km: number
  /** Estimated fare in VND */
  estimated_price_vnd: number
  /** Current booking status */
  status: BookingStatus
  /** ISO 8601 timestamp */
  created_at: string
}

/**
 * Client-side state for booking flow
 */
export interface BookingState {
  /** Current booking step */
  step: BookingStep
  /** Selected pickup location (null if not set) */
  pickup: Location | null
  /** Selected drop-off location (null if not set) */
  dropoff: Location | null
  /** Calculated distance in kilometers (null if not calculated) */
  distance_km: number | null
  /** Calculated price in VND (null if not calculated) */
  estimated_price_vnd: number | null
  /** Generated booking reference (null if not booked) */
  booking_reference: string | null
  /** Error message (null if no error) */
  error: string | null
}

/**
 * Geocoding API response from Nominatim
 */
export interface GeocodingResult {
  /** Display name of the location */
  display_name: string
  /** Latitude */
  lat: string
  /** Longitude */
  lon: string
  /** OSM type */
  osm_type: string
  /** OSM ID */
  osm_id: number
  /** Place type */
  type: string
  /** Address components */
  address: {
    [key: string]: string | undefined
  }
}

/**
 * Price calculation result
 */
export interface PriceResult {
  /** Distance in kilometers */
  distance_km: number
  /** Estimated price in VND */
  estimated_price_vnd: number
  /** Formatted price string (e.g., "50.000 ₫") */
  formatted_price: string
}

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * Location validation schema
 */
export const LocationSchema = z.object({
  address: z
    .string()
    .min(1, 'Address is required')
    .max(255, 'Address is too long'),
  latitude: z
    .number()
    .min(-90, 'Invalid latitude')
    .max(90, 'Invalid latitude'),
  longitude: z
    .number()
    .min(-180, 'Invalid longitude')
    .max(180, 'Invalid longitude'),
  display_name: z.string().optional(),
})

export type LocationInferred = z.infer<typeof LocationSchema>

/**
 * BookingRequest validation schema
 */
export const BookingRequestSchema = z.object({
  id: z.string().uuid('Invalid booking reference'),
  pickup: LocationSchema,
  dropoff: LocationSchema,
  distance_km: z
    .number()
    .positive('Distance must be greater than 0'),
  estimated_price_vnd: z
    .number()
    .min(10000, 'Minimum fare is 10,000 VND'),
  status: z.nativeEnum(BookingStatus),
  created_at: z.string().datetime('Invalid timestamp'),
}).refine(
  (data) => data.pickup.address !== data.dropoff.address,
  {
    message: 'Pickup and drop-off must be different locations',
    path: ['dropoff'],
  }
)

export type BookingRequestInferred = z.infer<typeof BookingRequestSchema>

/**
 * BookingState validation schema
 */
export const BookingStateSchema = z.object({
  step: z.nativeEnum(BookingStep),
  pickup: LocationSchema.nullable(),
  dropoff: LocationSchema.nullable(),
  distance_km: z.number().nullable(),
  estimated_price_vnd: z.number().nullable(),
  booking_reference: z.string().uuid().nullable(),
  error: z.string().nullable(),
})

export type BookingStateInferred = z.infer<typeof BookingStateSchema>

/**
 * Geocoding result validation schema
 */
export const GeocodingResultSchema = z.object({
  display_name: z.string(),
  lat: z.string(),
  lon: z.string(),
  osm_type: z.string(),
  osm_id: z.number(),
  type: z.string(),
  address: z.record(z.string().optional()),
})

export type GeocodingResultInferred = z.infer<typeof GeocodingResultSchema>

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if value is a valid Location
 */
export function isLocation(value: unknown): value is Location {
  return LocationSchema.safeParse(value).success
}

/**
 * Check if value is a valid BookingRequest
 */
export function isBookingRequest(value: unknown): value is BookingRequest {
  return BookingRequestSchema.safeParse(value).success
}

/**
 * Check if value is a valid BookingState
 */
export function isBookingState(value: unknown): value is BookingState {
  return BookingStateSchema.safeParse(value).success
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/**
 * Validation error codes
 */
export enum ValidationError {
  MISSING_PICKUP = 'MISSING_PICKUP',
  MISSING_DROPOFF = 'MISSING_DROPOFF',
  SAME_LOCATION = 'SAME_LOCATION',
  INVALID_LOCATION = 'INVALID_LOCATION',
  ZERO_DISTANCE = 'ZERO_DISTANCE',
}

/**
 * Network error codes
 */
export enum NetworkError {
  GEOCODING_FAILED = 'GEOCODING_FAILED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  RATE_LIMITED = 'RATE_LIMITED',
}

/**
 * Error message mapping
 */
export const ErrorMessages: Record<ValidationError | NetworkError, string> = {
  [ValidationError.MISSING_PICKUP]: 'Please enter a pickup location',
  [ValidationError.MISSING_DROPOFF]: 'Please enter a drop-off location',
  [ValidationError.SAME_LOCATION]:
    'Pickup and drop-off must be different',
  [ValidationError.INVALID_LOCATION]:
    'Location not found. Please try a different address',
  [ValidationError.ZERO_DISTANCE]:
    'Locations are too close. Please choose different locations',
  [NetworkError.GEOCODING_FAILED]:
    'Unable to find address. Check your connection and try again',
  [NetworkError.NETWORK_ERROR]:
    'Network error. Please check your internet connection',
  [NetworkError.RATE_LIMITED]:
    'Too many requests. Please wait a moment and try again',
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Price per kilometer in VND
 */
export const PRICE_PER_KM = 10000

/**
 * Minimum fare in VND
 */
export const MINIMUM_FARE = 10000

/**
 * Default map center (Hanoi, Vietnam)
 */
export const DEFAULT_MAP_CENTER: Location = {
  address: 'Hanoi, Vietnam',
  latitude: 21.0285,
  longitude: 105.8542,
  display_name: 'Hanoi, Vietnam',
}

/**
 * Default map zoom level
 */
export const DEFAULT_MAP_ZOOM = 13

/**
 * Booking search animation duration in milliseconds
 */
export const SEARCH_ANIMATION_DURATION = 3000

/**
 * Maximum reasonable distance (km) before warning
 */
export const MAX_DISTANCE_WARNING = 100

/**
 * Maximum reasonable price (VND) before warning
 */
export const MAX_PRICE_WARNING = 1000000

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format price as VND currency
 */
export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(amount)
}

/**
 * Generate a UUID for booking reference
 */
export function generateBookingReference(): string {
  return crypto.randomUUID()
}

/**
 * Calculate distance between two locations using Haversine formula
 */
export function calculateDistance(
  loc1: Location,
  loc2: Location
): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRadians(loc2.latitude - loc1.latitude)
  const dLon = toRadians(loc2.longitude - loc1.longitude)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(loc1.latitude)) *
      Math.cos(toRadians(loc2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Calculate estimated price based on distance
 */
export function calculatePrice(distance_km: number): PriceResult {
  const estimated_price_vnd = Math.round(distance_km * PRICE_PER_KM)
  return {
    distance_km: Math.round(distance_km * 10) / 10, // Round to 1 decimal
    estimated_price_vnd: Math.max(estimated_price_vnd, MINIMUM_FARE),
    formatted_price: formatVND(
      Math.max(estimated_price_vnd, MINIMUM_FARE)
    ),
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}
