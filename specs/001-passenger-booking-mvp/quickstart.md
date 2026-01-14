# Quickstart Guide: Passenger Booking Interface (MVP)

**Feature**: 001-passenger-booking-mvp
**Last Updated**: 2026-01-14

## Overview

This guide helps developers quickly understand and work with the Passenger Booking Interface MVP. It covers setup, architecture, development workflow, and common tasks.

## Prerequisites

- **Node.js**: 18.17+ (LTS)
- **npm**: 9.0+ or **yarn**: 1.22+ or **pnpm**: 8.0+
- **Git**: 2.30+ (optional, for version control)

## Project Setup

### 1. Initialize Next.js Project

```bash
# Create new Next.js project
npx create-next-app@latest taxi-app --typescript --tailwind --app --no-src-dir

# Navigate to project
cd taxi-app
```

**Options Selected**:
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- App Router: Yes
- Src directory: No
- Import alias: `@/*`

### 2. Install Dependencies

```bash
# Core dependencies
npm install leaflet react-leaflet zod turf

# TypeScript types
npm install -D @types/leaflet

# Development tools
npm install -D vitest @vitest/ui @playwright/test @testing-library/react @testing-library/jest-dom
```

### 3. Configure ESLint and Prettier

```bash
# Install Prettier
npm install -D prettier eslint-config-prettier

# Create .prettierrc
cat > .prettierrc << EOF
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
EOF
```

### 4. Configure TypeScript

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

---

## Project Structure

```
taxi-app/
├── app/
│   ├── booking/
│   │   ├── page.tsx              # Main booking page
│   │   └── layout.tsx            # Booking layout
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/
│   ├── booking/
│   │   ├── MapView.tsx           # Leaflet map component
│   │   ├── LocationInput.tsx     # Location input component
│   │   ├── PriceDisplay.tsx      # Price display component
│   │   ├── BookingButton.tsx     # Book Now button
│   │   ├── SearchingAnimation.tsx # Driver search animation
│   │   └── BookingConfirmation.tsx # Confirmation summary
│   └── ui/
│       ├── input.tsx             # Base input component
│       ├── button.tsx            # Base button component
│       └── card.tsx              # Base card component
├── lib/
│   ├── validation.ts             # Zod schemas
│   ├── geocoding.ts              # Nominatim API client
│   ├── distance.ts               # Distance calculation
│   ├── pricing.ts                # Price calculation
│   ├── formatting.ts             # Currency formatting
│   └── types.ts                 # TypeScript interfaces (copy from contracts/)
├── hooks/
│   └── useBookingState.ts        # Booking state management
├── specs/                        # Feature specifications
│   └── 001-passenger-booking-mvp/
│       ├── spec.md               # Feature specification
│       ├── plan.md               # Implementation plan
│       ├── research.md           # Research findings
│       ├── data-model.md         # Data model
│       ├── quickstart.md         # This file
│       └── contracts/
│           └── booking-api.ts    # API contracts
└── public/
    └── images/                   # Static assets
```

---

## Development Workflow

### 1. Create Components

#### Base UI Components (`components/ui/`)

```typescript
// components/ui/input.tsx
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      {...props}
    />
  )
}
```

```typescript
// components/ui/button.tsx
export function Button({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      {...props}
    >
      {children}
    </button>
  )
}
```

#### Booking Components (`components/booking/`)

```typescript
// components/booking/MapView.tsx
'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'

const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(m => m.Marker), { ssr: false })

export function MapView() {
  useEffect(() => {
    // Import Leaflet CSS
    import('leaflet/dist/leaflet.css')
  }, [])

  return (
    <MapContainer center={[21.0285, 105.8542]} zoom={13} className="h-96 w-full">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    </MapContainer>
  )
}
```

### 2. Implement Booking State

```typescript
// hooks/useBookingState.ts
'use client'

import { useReducer } from 'react'
import type { BookingState, Location } from '@/lib/types'

const initialState: BookingState = {
  step: 'input',
  pickup: null,
  dropoff: null,
  distance_km: null,
  estimated_price_vnd: null,
  booking_reference: null,
  error: null,
}

export function useBookingState() {
  const [state, dispatch] = useReducer(bookingReducer, initialState)

  // ... implementation
  return { state, dispatch }
}
```

### 3. Create Main Booking Page

```typescript
// app/booking/page.tsx
import dynamic from 'next/dynamic'

const BookingPageClient = dynamic(() => import('@/components/booking/BookingPageClient'), {
  ssr: false,
})

export default function BookingPage() {
  return <BookingPageClient />
}
```

---

## Common Tasks

### Add Geocoding Functionality

```typescript
// lib/geocoding.ts
export async function geocodeAddress(address: string): Promise<Location | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`,
      {
        headers: {
          'User-Agent': 'Taxi-App-MVP', // Required by Nominatim
        },
      }
    )

    if (!response.ok) return null

    const results = await response.json()
    if (results.length === 0) return null

    const { lat, lon, display_name } = results[0]
    return {
      address,
      latitude: parseFloat(lat),
      longitude: parseFloat(lon),
      display_name,
    }
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}
```

### Calculate Distance and Price

```typescript
// lib/pricing.ts
import { calculateDistance } from './distance'
import { PRICE_PER_KM, MINIMUM_FARE } from './types'

export function calculateEstimatedPrice(pickup: Location, dropoff: Location) {
  const distance_km = calculateDistance(pickup, dropoff)
  const estimated_price_vnd = Math.max(
    Math.round(distance_km * PRICE_PER_KM),
    MINIMUM_FARE
  )

  return {
    distance_km: Math.round(distance_km * 10) / 10,
    estimated_price_vnd,
    formatted_price: new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(estimated_price_vnd),
  }
}
```

### Validate User Input

```typescript
// lib/validation.ts
import { z } from 'zod'
import { LocationSchema } from './types'

export function validateLocation(data: unknown) {
  const result = LocationSchema.safeParse(data)
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.flatten().fieldErrors,
    }
  }
  return {
    valid: true,
    data: result.data,
  }
}
```

---

## Testing

### Unit Tests (Vitest)

```typescript
// lib/distance.test.ts
import { describe, it, expect } from 'vitest'
import { calculateDistance } from './distance'

describe('calculateDistance', () => {
  it('calculates distance between two points', () => {
    const hanoi = { latitude: 21.0285, longitude: 105.8542 }
    const hoChiMinh = { latitude: 10.8231, longitude: 106.6297 }
    const distance = calculateDistance(hanoi, hoChiMinh)
    expect(distance).toBeGreaterThan(1100) // ~1160 km
  })
})
```

### Component Tests

```typescript
// components/booking/LocationInput.test.tsx
import { render, screen } from '@testing-library/react'
import { LocationInput } from './LocationInput'

describe('LocationInput', () => {
  it('renders input field', () => {
    render(<LocationInput label="Pickup" value="" onChange={() => {}} />)
    expect(screen.getByLabelText('Pickup')).toBeInTheDocument()
  })
})
```

### E2E Tests (Playwright)

```typescript
// e2e/booking.spec.ts
import { test, expect } from '@playwright/test'

test('complete booking flow', async ({ page }) => {
  await page.goto('/booking')

  // Enter pickup location
  await page.fill('[data-testid="pickup-input"]', 'Hanoi, Vietnam')
  await page.click('[data-testid="pickup-suggestion-0"]')

  // Enter drop-off location
  await page.fill('[data-testid="dropoff-input"]', 'Ho Chi Minh, Vietnam')
  await page.click('[data-testid="dropoff-suggestion-0"]')

  // Check price display
  await expect(page.locator('[data-testid="price-display"]')).toBeVisible()

  // Book ride
  await page.click('[data-testid="book-now-button"]')

  // Wait for confirmation
  await expect(page.locator('[data-testid="booking-confirmation"]')).toBeVisible()
})
```

---

## Performance Optimization

### 1. Code Splitting

```typescript
// Dynamic import for map component
const MapView = dynamic(() => import('@/components/booking/MapView'), {
  loading: () => <p>Loading map...</p>,
  ssr: false,
})
```

### 2. Image Optimization

```typescript
import Image from 'next/image'

<Image src="/logo.png" alt="Logo" width={200} height={50} />
```

### 3. Debounce Input

```typescript
import { useDebouncedCallback } from 'use-debounce'

const debouncedGeocode = useDebouncedCallback(
  (value) => geocodeAddress(value),
  300
)
```

---

## Debugging

### Enable Leaflet Debug Mode

```typescript
import L from 'leaflet'

L.DEBUG = true
```

### Log State Changes

```typescript
console.log('[Booking State]', state)
```

### Network Requests

Check browser DevTools → Network tab for Nominatim API calls.

---

## Common Issues

### Issue: Map Not Rendering

**Solution**: Ensure `'use client'` directive and dynamic import with `{ ssr: false }`

### Issue: Geocoding Fails

**Solution**: Check User-Agent header (required by Nominatim), implement rate limiting (1 req/sec)

### Issue: TypeScript Errors

**Solution**: Ensure `tsconfig.json` has `strict: true` and all types are imported from `@/lib/types`

### Issue: Leaflet CSS Missing

**Solution**: Import Leaflet CSS in component:

```typescript
useEffect(() => {
  import('leaflet/dist/leaflet.css')
}, [])
```

---

## Next Steps

1. **Implement Components**: Build all booking components following the structure above
2. **Add Tests**: Write unit, integration, and E2E tests
3. **Optimize Performance**: Implement code splitting, lazy loading, caching
4. **Deploy**: Deploy to Vercel (Next.js recommended platform)
5. **Monitor**: Add logging and error tracking (Sentry)

---

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Leaflet Docs**: https://leafletjs.com/reference.html
- **React Leaflet**: https://react-leaflet.js.org/
- **Zod Docs**: https://zod.dev/
- **OpenStreetMap**: https://www.openstreetmap.org/
- **Nominatim API**: https://nominatim.org/release-docs/latest/api/Search/

---

## Support

For questions or issues:
1. Check `research.md` for technical decisions
2. Review `data-model.md` for entity definitions
3. See `contracts/booking-api.ts` for API contracts
4. Refer to `spec.md` for functional requirements
