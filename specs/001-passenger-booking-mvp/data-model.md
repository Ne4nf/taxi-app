# Data Model: Passenger Booking Interface (MVP)

**Feature**: 001-passenger-booking-mvp
**Date**: 2026-01-14
**Phase**: Phase 1 - Design & Contracts

## Overview

This document defines the data entities, state structures, and validation rules for the Passenger Booking Interface MVP. Since this MVP uses client-side state without persistence, all data is transient and stored in React component state.

## Core Entities

### 1. Location

Represents a geographic point with address information.

**Fields**:
- `address` (string, required): Human-readable address (e.g., "1 Hoang Minh Thong, Hanoi")
- `latitude` (number, required): Decimal latitude (-90 to 90)
- `longitude` (number, required): Decimal longitude (-180 to 180)
- `display_name` (string, optional): Full formatted address from geocoding service

**Validation Rules**:
- Address: Non-empty string, max 255 characters
- Latitude: -90 ≤ latitude ≤ 90
- Longitude: -180 ≤ longitude ≤ 180

**TypeScript Interface**:
```typescript
interface Location {
  address: string
  latitude: number
  longitude: number
  display_name?: string
}
```

**Zod Schema**:
```typescript
import { z } from 'zod'

export const LocationSchema = z.object({
  address: z.string().min(1, "Address is required").max(255),
  latitude: z.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  longitude: z.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
  display_name: z.string().optional(),
})

export type Location = z.infer<typeof LocationSchema>
```

---

### 2. BookingRequest

Represents a passenger's ride request containing pickup, drop-off, pricing, and metadata.

**Fields**:
- `id` (string, required): Unique booking reference (UUID format)
- `pickup` (Location, required): Pickup location
- `dropoff` (Location, required): Drop-off location
- `distance_km` (number, required): Distance between locations in kilometers
- `estimated_price_vnd` (number, required): Estimated fare in VND
- `status` (enum, required): Booking status
- `created_at` (timestamp, required): ISO 8601 timestamp

**Validation Rules**:
- pickup and dropoff must have different addresses
- distance_km must be > 0
- estimated_price_vnd must be ≥ 10,000 (minimum 1km)

**TypeScript Interface**:
```typescript
type BookingStatus = 'pending' | 'searching' | 'confirmed' | 'cancelled'

interface BookingRequest {
  id: string
  pickup: Location
  dropoff: Location
  distance_km: number
  estimated_price_vnd: number
  status: BookingStatus
  created_at: string
}
```

**Zod Schema**:
```typescript
const BookingStatusSchema = z.enum(['pending', 'searching', 'confirmed', 'cancelled'])

export const BookingRequestSchema = z.object({
  id: z.string().uuid(),
  pickup: LocationSchema,
  dropoff: LocationSchema,
  distance_km: z.number().positive("Distance must be greater than 0"),
  estimated_price_vnd: z.number().min(10000, "Minimum fare is 10,000 VND"),
  status: BookingStatusSchema,
  created_at: z.string().datetime(),
}).refine(
  (data) => data.pickup.address !== data.dropoff.address,
  { message: "Pickup and drop-off must be different locations", path: ["dropoff"] }
)

export type BookingRequest = z.infer<typeof BookingRequestSchema>
```

---

### 3. BookingState

Client-side state management for the booking flow.

**Fields**:
- `step` (enum, required): Current booking step
- `pickup` (Location | null, optional): Selected pickup location
- `dropoff` (Location | null, optional): Selected drop-off location
- `distance_km` (number | null, optional): Calculated distance
- `estimated_price_vnd` (number | null, optional): Calculated price
- `booking_reference` (string | null, optional): Generated booking ID
- `error` (string | null, optional): Error message

**TypeScript Interface**:
```typescript
type BookingStep = 'input' | 'searching' | 'confirmed' | 'error'

interface BookingState {
  step: BookingStep
  pickup: Location | null
  dropoff: Location | null
  distance_km: number | null
  estimated_price_vnd: number | null
  booking_reference: string | null
  error: string | null
}
```

**State Transitions**:
```
input → searching → confirmed
  ↓         ↓
error ←─────┘
```

**Initial State**:
```typescript
const initialBookingState: BookingState = {
  step: 'input',
  pickup: null,
  dropoff: null,
  distance_km: null,
  estimated_price_vnd: null,
  booking_reference: null,
  error: null,
}
```

---

## Derived Data

### Price Calculation

**Formula**: `price = distance_km × 10,000`

**Examples**:
- 1 km = 10,000 VND
- 5 km = 50,000 VND
- 12.5 km = 125,000 VND

**Rounding**: Round to nearest integer VND

**Edge Cases**:
- If distance_km = 0, show error (same location)
- If distance_km > 100, show warning (long trip)
- If estimated_price_vnd > 1,000,000, show warning (expensive trip)

---

### Distance Calculation

**Method**: Haversine formula (straight-line distance)

**Input**: Two (lat, lng) pairs
**Output**: Distance in kilometers

**Pseudo-code**:
```typescript
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
```

---

## State Machine

### Booking Flow States

```typescript
type StateAction =
  | { type: 'SET_PICKUP'; payload: Location }
  | { type: 'SET_DROPOFF'; payload: Location }
  | { type: 'CALCULATE_PRICE' }
  | { type: 'START_SEARCH' }
  | { type: 'CONFIRM_BOOKING'; payload: { reference: string } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESET' }
```

**Transitions**:
1. User enters pickup → `SET_PICKUP` → Update state
2. User enters dropoff → `SET_DROPOFF` → Update state
3. Both locations set → `CALCULATE_PRICE` → Update distance & price
4. User clicks "Book Now" → `START_SEARCH` → Change step to 'searching'
5. 3-5 seconds later → `CONFIRM_BOOKING` → Change step to 'confirmed'
6. Any error → `SET_ERROR` → Change step to 'error'
7. New booking → `RESET` → Return to initial state

---

## Error States

### Validation Errors

| Error | Condition | User Message |
|-------|-----------|--------------|
| `MISSING_PICKUP` | pickup.address is empty | "Please enter a pickup location" |
| `MISSING_DROPOFF` | dropoff.address is empty | "Please enter a drop-off location" |
| `SAME_LOCATION` | pickup === dropoff | "Pickup and drop-off must be different" |
| `INVALID_LOCATION` | geocoding fails | "Location not found. Please try a different address" |
| `ZERO_DISTANCE` | distance_km = 0 | "Locations are too close. Please choose different locations" |

### Network Errors

| Error | Condition | User Message |
|-------|-----------|--------------|
| `GEOCODING_FAILED` | Nominatim API error | "Unable to find address. Check your connection and try again" |
| `NETWORK_ERROR` | Fetch failed | "Network error. Please check your internet connection" |
| `RATE_LIMITED` | Too many requests | "Too many requests. Please wait a moment and try again" |

---

## Data Persistence

**MVP Approach**: Client-side state only (no persistence)

**Optional Enhancement**: Session storage for refresh recovery

```typescript
// Save state to sessionStorage
function saveBookingState(state: BookingState): void {
  sessionStorage.setItem('bookingState', JSON.stringify(state))
}

// Load state from sessionStorage
function loadBookingState(): BookingState | null {
  const saved = sessionStorage.getItem('bookingState')
  return saved ? JSON.parse(saved) : null
}

// Clear state
function clearBookingState(): void {
  sessionStorage.removeItem('bookingState')
}
```

**Use Cases**:
- Survive page refresh
- Resume booking after accidental navigation
- Clear state after successful booking

---

## Relationships

**Entity Relationship Diagram**:
```
BookingState (1) ──→ (1) Location (pickup)
                  └──→ (1) Location (dropoff)

BookingRequest (1) ──→ (1) Location (pickup)
                    └──→ (1) Location (dropoff)
                    ──→ (1) BookingStatus
```

**No Foreign Keys**: Client-side state, no database relationships

---

## Indexes & Queries

**Not Applicable**: No database in MVP (client-side state only)

**Future Considerations** (when adding Supabase):
- Index on `booking_requests.created_at` (for sorting recent bookings)
- Index on `booking_requests.status` (for filtering active bookings)
- Composite index on `(user_id, created_at)` (for user booking history)

---

## Scalability Considerations

### Current Limitations (MVP)

- **No Persistence**: Bookings lost on refresh or navigation
- **No History**: Cannot view past bookings
- **Single Session**: Only one booking at a time
- **No User Accounts**: Cannot attribute bookings to users

### Future Enhancements

1. **Add Supabase Integration**:
   - Persist `BookingRequest` to database
   - Add `user_id` foreign key (when auth is added)
   - Implement RLS policies for data isolation

2. **Add Booking History**:
   - Query past bookings by user
   - Implement pagination for large lists

3. **Add Real-time Updates**:
   - WebSocket connection for driver location
   - Live status updates

---

## Validation Summary

**Pre-Booking Validation** (before "Book Now"):
1. Pickup location exists and is valid
2. Drop-off location exists and is valid
3. Pickup ≠ Drop-off
4. Distance > 0 km
5. Price ≥ 10,000 VND

**Post-Booking Validation** (after "Book Now"):
1. Booking reference is valid UUID
2. Status transition is valid
3. Timestamp is ISO 8601 format

---

## Next Steps

1. **contracts/**: TypeScript interfaces exported as `booking-api.ts`
2. **Implementation**: Create `lib/validation.ts` with Zod schemas
3. **Testing**: Unit tests for validation rules
4. **Integration**: Test state transitions in components
