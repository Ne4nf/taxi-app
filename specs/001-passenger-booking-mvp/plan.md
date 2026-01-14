# Implementation Plan: Passenger Booking Interface (MVP)

**Branch**: `001-passenger-booking-mvp` | **Date**: 2026-01-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-passenger-booking-mvp/spec.md`

**Note**: This template is filled in by the `/specledger.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a passenger-facing booking interface allowing users to view a map, enter pickup/drop-off locations, receive estimated pricing, and submit booking requests with visual feedback. This MVP requires no authentication, uses free-tier mapping solutions, and implements mock driver search simulation. Technical approach will use Next.js 14 App Router with React Server Components, Leaflet + OpenStreetMap for free mapping, and client-side state management for booking flow.

## Technical Context

**Language/Version**: TypeScript 5.3+ (strict mode), Next.js 14.1+ (App Router)
**Primary Dependencies**: React 18+, Leaflet (map), react-leaflet (React bindings), Nominatim API (free geocoding), Turf.js (distance calculation), Zod (validation)
**Storage**: Supabase PostgreSQL (for future use - MVP uses in-memory state), Next.js server components
**Testing**: Vitest (unit), Playwright (end-to-end), Testing Library (component)
**Target Platform**: Web browser (mobile, tablet, desktop) - responsive PWA
**Project Type**: Web application (Next.js full-stack with server/client components)
**Performance Goals**:
  - Initial page load < 2s FCP on 3G
  - Map interactive within 3s
  - Price calculation < 2s after location entry
  - Booking confirmation < 5s after submission
**Constraints**:
  - Must use free-tier map provider (no API keys required)
  - No authentication required for MVP
  - Straight-line distance calculation (Haversine formula)
  - Mock driver search (3-5s animation)
  - Client-side booking state (no persistence required)
**Scale/Scope**:
  - Single booking page interface
  - ~3-5 React components
  - Handle concurrent users without rate limiting (MVP)
  - Support Vietnamese locale (VND currency)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with principles from `.specify/memory/constitution.md`:

- [x] **Specification-First**: Spec.md complete with 3 prioritized (P1) user stories, 15 functional requirements, 8 success criteria, and 8 edge cases
- [x] **Test-First**: Test strategy defined in research.md - Vitest (unit), Playwright (E2E), React Testing Library (component). Contract tests for geocoding API, integration tests for booking flow, unit tests for distance/pricing calculations
- [x] **Code Quality**: ESLint with Next.js rules, Prettier (2-space indent), TypeScript strict mode - configured per quickstart.md
- [x] **UX Consistency**: User flows documented in spec.md with 5 acceptance scenarios per story covering map interaction, location input, price display, and booking confirmation. Tailwind CSS for consistent styling
- [x] **Performance**: Metrics defined in Technical Context and Success Criteria (< 2s FCP, < 3s map load, < 2s price calc, < 5s confirmation). Code splitting and lazy loading strategy documented in research.md
- [x] **Observability**: Logging strategy defined - client-side error tracking for geocoding failures, user action logging for booking events, correlation IDs for booking requests (via booking_reference field)
- [ ] **Issue Tracking**: Beads epic will be created in Phase 2 planning (sl-001-passenger-booking-mvp)

**Complexity Violations** (if any, justify in Complexity Tracking table below):
- None identified - all principles can be met with standard Next.js + free-tier dependencies

## Project Structure

### Documentation (this feature)

```text
specs/001-passenger-booking-mvp/
├── plan.md              # This file (/specledger.plan command output)
├── research.md          # Phase 0 output (/specledger.plan command)
├── data-model.md        # Phase 1 output (/specledger.plan command)
├── quickstart.md        # Phase 1 output (/specledger.plan command)
├── contracts/           # Phase 1 output (/specledger.plan command)
│   └── booking-api.ts   # TypeScript interfaces for booking flow
└── tasks.md             # Phase 2 output (/specledger.tasks command - NOT created by /specledger.plan)
```

### Source Code (repository root)

```text
app/
├── booking/
│   ├── page.tsx                 # Main booking page (server component)
│   └── layout.tsx               # Booking layout (if needed)
├── globals.css                  # Tailwind directives + custom styles
├── layout.tsx                   # Root layout
└── page.tsx                     # Home page (redirect to /booking)

components/
├── booking/
│   ├── MapView.tsx              # Leaflet map component (client)
│   ├── LocationInput.tsx        # Pickup/drop-off input (client)
│   ├── PriceDisplay.tsx         # Estimated price component (client)
│   ├── BookingButton.tsx        # Book Now button (client)
│   ├── SearchingAnimation.tsx   # Driver search animation (client)
│   └── BookingConfirmation.tsx  # Confirmation summary (client)
└── ui/
    ├── input.tsx                # Base input component (Tailwind)
    ├── button.tsx               # Base button component (Tailwind)
    └── card.tsx                 # Base card component (Tailwind)

lib/
├── validation.ts                # Zod schemas for locations/booking
├── geocoding.ts                 # Nominatim API client
├── distance.ts                  # Haversine distance calculation
├── pricing.ts                   # Price calculation logic (10k VND/km)
├── formatting.ts                # Currency formatting (VND)
└── types.ts                     # TypeScript interfaces

hooks/
└── useBookingState.ts           # Client-side booking state management

public/
└── images/                      # Static assets if needed
```

**Structure Decision**: Next.js 14 App Router structure with server components for performance. Client components only where interactive (map, inputs, state management). Organized by feature (booking/) with shared UI components. TypeScript strict mode throughout. No backend API routes needed for MVP (client-side state only).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No complexity violations - all constitution principles can be met with standard implementation patterns.
