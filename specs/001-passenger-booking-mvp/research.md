# Research: Passenger Booking Interface (MVP)

**Feature**: 001-passenger-booking-mvp
**Date**: 2026-01-14
**Phase**: Phase 0 - Research & Technical Decisions

## Overview

This document captures research findings and technical decisions for the Passenger Booking Interface MVP. All decisions prioritize free-tier solutions, simplicity for MVP, and alignment with the project constitution (Next.js 14, TypeScript, Tailwind CSS, Supabase).

## Prior Work

No prior features or tasks exist in the issue tracker. This is the foundational feature for the Taxi Booking Web App.

## Research Topics

### 1. Map Provider Selection

**Decision**: Leaflet + OpenStreetMap (OSM)

**Rationale**:
- **Zero API key requirement**: Unlike Google Maps which requires API keys and billing setup
- **Free forever**: OSM data is open-source and free to use
- **Lightweight**: Leaflet core is ~40KB gzipped, meets performance budget
- **React ecosystem**: react-leaflet provides React components for Leaflet
- **Mobile-friendly**: Touch interactions built-in, responsive out of box
- **Vietnam coverage**: OpenStreetMap has comprehensive coverage of Vietnam

**Alternatives Considered**:
- **Google Maps JavaScript API**:
  - Pros: Superior map quality, extensive features, good documentation
  - Cons: Requires API key, billing setup, $200 free credit then pay-as-you-go, overkill for MVP
- **Mapbox GL JS**:
  - Pros: Beautiful maps, customizable, vector tiles
  - Cons: Requires access token, free tier has 50k loads/month then paid, more complex setup
- **MapLibre GL**:
  - Pros: Open-source fork of Mapbox, free
  - Cons: Vector tiles require tile server setup, more complex than Leaflet for simple use case

**Implementation Notes**:
- Use Leaflet 1.9.x (stable)
- Use react-leaflet 4.x for React integration
- OpenStreetMap tile server: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
- Consider adding custom marker icons for pickup/drop-off locations
- Add attribution to OSM (required by license)

---

### 2. Geocoding Service (Address → Coordinates)

**Decision**: Nominatim API (OpenStreetMap's geocoding service)

**Rationale**:
- **Free**: No API key required, rate-limited to 1 request/second (acceptable for MVP)
- - **Open-source**: Part of OpenStreetMap ecosystem
- **Vietnam support**: Good coverage of Vietnamese addresses
- **Simple REST API**: Easy to integrate with fetch/axios
- **Reverse geocoding**: Also supports coordinates → address (useful for map clicks)

**Alternatives Considered**:
- **Google Geocoding API**:
  - Pros: Best accuracy, worldwide coverage
  - Cons: Requires API key, $5/1000 requests after free tier
- **Mapbox Geocoding**:
  - Pros: Fast, good results
  - Cons: Requires access token, free tier limits
- **Here Technologies**:
  - Pros: Good mapping data
  - Cons: Freemium model, requires registration

**Implementation Notes**:
- Base URL: `https://nominatim.openstreetmap.org/search`
- Required params: `q` (query), `format=json`
- Add User-Agent header (required by Nominatim policy)
- Cache results to reduce API calls
- Debounce user input (300ms) to avoid excessive requests
- Handle "no results" gracefully

---

### 3. Distance Calculation Method

**Decision**: Haversine Formula (straight-line distance)

**Rationale**:
- **Sufficient for MVP**: Users expect rough estimates, not exact routing distances
- **Fast calculation**: O(1) computation, no external API calls
- **No rate limits**: Calculate instantly without paying for routing API
- **Simple implementation**: ~20 lines of code

**Alternatives Considered**:
- **OSRM (Open Source Routing Machine)**:
  - Pros: Actual road distance, more accurate pricing
  - Cons: Requires self-hosting or public API (rate-limited), slower response
- **Google Directions API**:
  - Pros: Most accurate, traffic-aware
  - Cons: Requires API key, $5/1000 requests, overkill for MVP
- **Mapbox Directions API**:
  - Pros: Good routing, reasonable pricing
  - Cons: Requires access token, free tier limited

**Implementation Notes**:
- Use Haversine formula to calculate great-circle distance between two lat/lng points
- Formula returns distance in kilometers
- TypeScript implementation available in `turf.js` or custom function
- Round to 1 decimal place for display (e.g., "5.2 km")
- Formula: `2 * R * asin(sqrt(haversine(θ2 - θ1) + cos(θ1) * cos(θ2) * haversine(φ2 - φ1)))`

---

### 4. Client-Side State Management

**Decision**: React Context + useState/useReducer (no external library)

**Rationale**:
- **Sufficient for MVP**: Single booking page, minimal state complexity
- **No additional dependencies**: Keeps bundle size small
- **Built-in hooks**: React 18's useReducer can handle booking state transitions
- **Server components compatible**: Client components only where needed

**State Structure**:
```typescript
type BookingState = {
  step: 'input' | 'searching' | 'confirmed'
  pickup: Location | null
  dropoff: Location | null
  distance: number | null
  estimatedPrice: number | null
  bookingReference: string | null
  error: string | null
}
```

**Alternatives Considered**:
- **Zustand**:
  - Pros: Simple API, TypeScript-friendly
  - Cons: Additional dependency (1.2KB), not needed for single-page flow
- **Redux Toolkit**:
  - Pros: Powerful, great for complex state
  - Cons: Overkill for MVP, adds boilerplate
- **Jotai/Recoil**:
  - Pros: Atomic state, flexible
  - Cons: Additional learning curve, not needed

**Implementation Notes**:
- Create `hooks/useBookingState.ts` custom hook
- Use useReducer for state transitions (input → searching → confirmed)
- Persist state to sessionStorage (optional, for refresh survival)
- Reset state on successful booking

---

### 5. Testing Strategy

**Decision**: Vitest (unit) + Playwright (E2E) + React Testing Library

**Rationale**:
- **Vitest**: Fast, native ESM support, Jest-compatible API, works with Next.js 14
- **Playwright**: Cross-browser E2E testing, handles map interactions well
- **React Testing Library**: Component testing, user-centric queries

**Test Coverage**:
- Unit tests: Distance calculation, price calculation, currency formatting, validation schemas
- Integration tests: Location input + geocoding, state transitions
- E2E tests: Complete booking flow (map load → enter locations → book → confirm)

**Alternatives Considered**:
- **Jest**:
  - Pros: Industry standard, large ecosystem
  - Cons: Slower than Vitest, ESM support requires configuration
- **Cypress**:
  - Pros: Popular E2E framework
  - Cons: Heavier than Playwright, slower test execution

---

### 6. Form Validation

**Decision**: Zod schemas

**Rationale**:
- **TypeScript-first**: Infer types from schemas
- **Runtime validation**: Validate user input before API calls
- **Great error messages**: Automatic error formatting
- **Lightweight**: ~60KB bundle size

**Schema Example**:
```typescript
const LocationSchema = z.object({
  address: z.string().min(1, "Address is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

const BookingSchema = z.object({
  pickup: LocationSchema,
  dropoff: LocationSchema,
}).refine(
  (data) => data.pickup.address !== data.dropoff.address,
  { message: "Pickup and drop-off must be different" }
)
```

---

### 7. Currency Formatting (VND)

**Decision**: Intl.NumberFormat API

**Rationale**:
- **Built-in browser API**: No library needed
- **Vietnamese locale**: `vi-VN` locale handles VND formatting
- **Compact**: Formats as "50.000 ₫" automatically

**Implementation**:
```typescript
const formatVND = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(amount)
}
```

---

### 8. Map Component Architecture

**Decision**: Client Component with react-leaflet

**Architecture**:
- `MapView.tsx`: Client component wrapping Leaflet map
- Server component (`page.tsx`) renders layout and non-interactive UI
- Map only renders on client (use `'use client'` directive)

**Implementation Notes**:
- Use dynamic import to avoid SSR issues: `dynamic(() => import('./MapView'), { ssr: false })`
- Center map on user's geolocation or default to Hanoi coordinates
- Zoom level: 13 (city-level)
- Add tile layer with OSM
- Add marker layer for pickup/drop-off points

---

### 9. Geolocation API

**Decision**: Browser Geolocation API (`navigator.geolocation`)

**Rationale**:
- **Built-in**: No external dependencies
- **Privacy-respecting**: Requires user permission
- **Sufficient**: Returns lat/lng with ~10m accuracy

**Implementation Notes**:
- Use `navigator.geolocation.getCurrentPosition()` for one-time location
- Handle permission denial gracefully (fallback to default location)
- Handle timeout (10 seconds)
- Handle errors (not supported, permission denied, timeout)

---

### 10. Mock Driver Search Animation

**Decision**: CSS animation + setTimeout

**Rationale**:
- **Simple**: No complex state management
- **Lightweight**: No additional libraries
- **Controllable**: Fixed 3-5 second duration

**Implementation**:
- CSS spinner or pulsing car icon
- `setTimeout` for 3-5 seconds
- Transition to confirmation state

---

## Technical Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Nominatim rate limiting (1 req/sec) | Medium | Implement debounce (300ms), cache results |
| OSM tile server downtime | Low | Add error handling, fallback message |
| Leaflet SSR issues | Medium | Use dynamic import with `{ ssr: false }` |
| Geolocation permission denied | Low | Fallback to default location (Hanoi) |
| Large bundle size from Leaflet | Low | Tree-shaking, dynamic import, code splitting |

---

## Performance Optimization Strategy

1. **Code Splitting**: Dynamic import for map component
2. **Image Optimization**: Next.js Image for any static images
3. **Caching**: Cache geocoding results in sessionStorage
4. **Debouncing**: Debounce location input (300ms)
5. **Lazy Loading**: Load map only when needed (viewport or user interaction)
6. **Bundle Analysis**: Use `@next/bundle-analyzer` to monitor size

---

## Security Considerations

1. **Input Sanitization**: Zod validation on all user inputs
2. **XSS Prevention**: React automatically escapes content; avoid `dangerouslySetInnerHTML`
3. **Rate Limiting**: Client-side debounce prevents excessive Nominatim requests
4. **Error Messages**: Don't expose sensitive system information
5. **HTTPS**: Use HTTPS for all external API calls (Nominatim)

---

## Dependencies Summary

**Core**:
- `next@14.1+` - Framework
- `react@18+` - UI library
- `typescript@5.3+` - Type safety

**Map & Geolocation**:
- `leaflet@1.9+` - Map library
- `react-leaflet@4+` - React bindings for Leaflet
- `@types/leaflet` - TypeScript types

**Validation & Utilities**:
- `zod@3+` - Schema validation
- `turf@turf` - Distance calculation (or custom implementation)

**Testing**:
- `vitest` - Unit testing
- `@playwright/test` - E2E testing
- `@testing-library/react` - Component testing

**Linting & Formatting**:
- `eslint` - Linting
- `eslint-config-next` - Next.js ESLint config
- `prettier` - Code formatting

---

## Next Steps

Phase 1 will produce:
1. **data-model.md** - Entity definitions, state schema, validation rules
2. **contracts/** - TypeScript interfaces for booking flow
3. **quickstart.md** - Developer onboarding guide

All technical decisions are locked and ready for design phase.
