---
description: "Task list for Passenger Booking Interface MVP implementation"
---

# Tasks Index: Passenger Booking Interface (MVP)

Beads Issue Graph Index into the tasks and phases for this feature implementation.
This index does **not contain tasks directly**—those are fully managed through Beads CLI.

## Feature Tracking

* **Beads Epic ID**: `taxi-app-rzy`
* **User Stories Source**: `specs/001-passenger-booking-mvp/spec.md`
* **Research Inputs**: `specs/001-passenger-booking-mvp/research.md`
* **Planning Details**: `specs/001-passenger-booking-mvp/plan.md`
* **Data Model**: `specs/001-passenger-booking-mvp/data-model.md`
* **Contract Definitions**: `specs/001-passenger-booking-mvp/contracts/`
* **Quickstart Guide**: `specs/001-passenger-booking-mvp/quickstart.md`

## Beads Query Hints

Use the `bd` CLI to query and manipulate the issue graph:

```bash
# Find all open tasks for this feature
bd list --label spec:001-passenger-booking-mvp --status open --limit 10

# Find ready tasks to implement
bd ready --label spec:001-passenger-booking-mvp --limit 5

# See dependencies for issue
bd dep tree [issue-id]

# View issues by component
bd list --label 'component:ui' --label 'spec:001-passenger-booking-mvp' --limit 5

# Show all phases
bd list --type feature --label 'spec:001-passenger-booking-mvp'

# Show tasks by user story
bd list --label 'story:US1' --label 'spec:001-passenger-booking-mvp' --limit 10
```

## Tasks and Phases Structure

This feature follows Beads' 2-level graph structure:

* **Epic**: `taxi-app-rzy` → represents the whole feature
* **Phases**: Beads issues of type `feature`, child of the epic
  * Phase = a user story group or technical milestone (setup, foundational, US1, US2, US3)
* **Tasks**: Issues of type `task`, children of each feature issue (phase)

## Convention Summary

| Type    | Description                  | Labels                                 |
| ------- | ---------------------------- | -------------------------------------- |
| epic    | Full feature epic            | `spec:001-passenger-booking-mvp`       |
| feature | Implementation phase / story | `phase:[name]`, `story:[US#]`          |
| task    | Implementation task          | `component:[x]`, `fr:[fr-id]`          |

## Agent Execution Flow

MCP agents and AI workflows should:

1. **Assume `bd init` already done** by `specify init`
2. **Use `bd create`** to directly generate Beads issues
3. **Set metadata and dependencies** in the graph, not markdown
4. **Use this markdown only as a navigational anchor**

> Agents MUST NOT output tasks into this file. They MUST use Beads CLI to record all task and phase structure.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

**Feature Issue**: `taxi-app-3xc`

**Tasks**:
- [ ] `taxi-app-xru` Initialize Next.js 14 project (P0)
- [ ] `taxi-app-54x` Install core dependencies (P0)
- [ ] `taxi-app-i0q` Configure ESLint and Prettier (P1)

**Acceptance**: Next.js project running on localhost:3000, all dependencies installed, linting configured

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure needed by ALL user stories

**Feature Issue**: `taxi-app-q5b`

**Tasks**:
- [ ] `taxi-app-ys7` Create base UI components (P1) - Input, Button, Card
- [ ] `taxi-app-19l` Copy contracts to lib directory (P0) - TypeScript interfaces and Zod schemas
- [ ] `taxi-app-rea` Create geocoding service (P1) - Nominatim API client
- [ ] `taxi-app-aqr` Implement distance calculation utility (P1) - Haversine formula

**Blocking**: These tasks MUST complete before ANY user story can begin

**Acceptance**: Base UI components usable, types available, geocoding and distance utilities functional

---

## Phase 3: User Story 1 - View Map and Enter Locations

**Purpose**: Display interactive map and allow location input

**Feature Issue**: `taxi-app-jk7`

**Story Goal**: A passenger opens the booking application and sees an interactive map displaying their current area. They enter pickup and drop-off locations to request a ride.

**Priority**: P1 (MVP critical)

**Independent Test**: Open booking page, view map, click to place marker, type address, see suggestions

**Tasks**:
- [ ] `taxi-app-50t` Create MapView component with Leaflet (P1) - Interactive map with OSM tiles
- [ ] `taxi-app-it6` Create LocationInput component with geocoding (P1) - Input with autocomplete and API calls

**Acceptance Scenarios**:
1. Map displays centered on Hanoi with OSM tiles
2. Clicking map places marker at location
3. Typing in input shows address suggestions
4. Selecting suggestion updates state with Location object

**Dependencies**:
- Depends on Phase 2 (foundational components)
- Independent of US2 and US3 (can be implemented in parallel)

---

## Phase 4: User Story 2 - View Estimated Price

**Purpose**: Calculate and display trip fare estimate

**Feature Issue**: `taxi-app-5mr`

**Story Goal**: A passenger enters pickup and drop-off locations and sees an estimated fare for their trip before booking.

**Priority**: P1 (MVP critical)

**Independent Test**: Enter any two locations, verify price appears and updates dynamically

**Tasks**:
- [ ] `taxi-app-jjo` Create PriceDisplay component (P1) - Display formatted VND price and distance

**Acceptance Scenarios**:
1. When both locations set, price displays automatically
2. Price updates when either location changes
3. Formula: distance (km) × 10,000 VND (e.g., 5km = 50,000 VND)
4. Validation: Same locations show error, zero distance prevented

**Dependencies**:
- Depends on Phase 2 (distance calculation, types)
- Depends on US1 (locations must be enterable)
- Independent of US3 (can be implemented in parallel)

---

## Phase 5: User Story 3 - Book Ride and See Driver Search

**Purpose**: Submit booking and show confirmation flow

**Feature Issue**: `taxi-app-0rm`

**Story Goal**: A passenger confirms their booking by clicking "Book Now" and sees visual feedback indicating the system is searching for an available driver.

**Priority**: P1 (MVP critical)

**Independent Test**: Enter locations, click "Book Now", observe searching animation, see confirmation

**Tasks**:
- [ ] `taxi-app-69g` Implement useBookingState hook (P0) - State management with useReducer
- [ ] `taxi-app-aqh` Create SearchingAnimation component (P1) - Loading animation (3-5 seconds)
- [ ] `taxi-app-yv7` Create BookingConfirmation component (P1) - Summary with booking details
- [ ] `taxi-app-9q4` Create BookingButton component (P1) - "Book Now" button with validation
- [ ] `taxi-app-dpt` Create main booking page (P0) - Integrate all components

**Acceptance Scenarios**:
1. "Book Now" button disabled until valid locations entered
2. Clicking button shows "Searching for driver..." animation
3. After 3-5 seconds, confirmation appears with:
   - Pickup and drop-off addresses
   - Distance and estimated price
   - Unique booking reference (UUID)
4. Error states handled gracefully

**Dependencies**:
- Depends on Phase 2 (foundational components)
- Depends on US1 (location inputs)
- Depends on US2 (price display)
- Completes the booking flow

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

**MVP = Phase 1 + Phase 2 + Phase 3 (US1 only)**

Deliverables:
1. Project initialized with Next.js, TypeScript, Tailwind
2. Base UI components (Input, Button, Card)
3. Map display with Leaflet + OpenStreetMap
4. Location input with geocoding (Nominatim API)
5. TypeScript interfaces and validation schemas

**Value**: Users can view the map and enter pickup/drop-off locations

**Next Increment**: Add US2 (price estimation)

**Full Feature**: Add US3 (booking flow and confirmation)

### Execution Order

1. **Setup Phase** (taxi-app-3zc) → 3 tasks
2. **Foundational Phase** (taxi-app-q5b) → 4 tasks (BLOCKING)
3. **US1 Phase** (taxi-app-jk7) → 2 tasks (can run in parallel with US2 after foundational)
4. **US2 Phase** (taxi-app-5mr) → 1 task (can run in parallel with US1 after foundational)
5. **US3 Phase** (taxi-app-0rm) → 5 tasks (MUST wait for US1 and US2)

### Parallelization Opportunities

**After Foundational Phase completes**:
- US1 (MapView + LocationInput) can be built in parallel with US2 (PriceDisplay)
- Both are independent and only depend on foundational components

**Within US3**:
- useBookingState, SearchingAnimation, BookingConfirmation, BookingButton can all be built in parallel
- Only the main booking page (taxi-app-dpt) must wait for all other components

---

## Task Count Summary

| Phase          | Feature Issue   | Tasks | Priority | Status       |
| -------------- | --------------- | ----- | -------- | ------------ |
| Setup          | taxi-app-3zc    | 3     | P0-P1    | Not started  |
| Foundational   | taxi-app-q5b    | 4     | P0-P1    | Not started  |
| US1 (Map)      | taxi-app-jk7    | 2     | P1       | Not started  |
| US2 (Price)    | taxi-app-5mr    | 1     | P1       | Not started  |
| US3 (Booking)  | taxi-app-0rm    | 5     | P0-P1    | Not started  |
| **TOTAL**      |                 | **15** |          | **Not started** |

---

## Story Testability

Each user story is **independently testable**:

✅ **US1**: Can open map, enter locations, see markers without US2 or US3
✅ **US2**: Can enter locations and see price without booking flow
✅ **US3**: Can complete booking (depends on US1+US2, but self-contained flow)

---

## Quick Start Commands

```bash
# Initialize Beads (already done)
bd init

# View epic
bd show taxi-app-rzy

# List all tasks
bd list --label spec:001-passenger-booking-mvp --type task

# Find ready tasks (no unmet dependencies)
bd ready --label spec:001-passenger-booking-mvp --limit 5

# Start working on a task
bd start [task-id]

# Complete a task
bd close [task-id] --reason "Implementation complete"

# View progress
bd stats --label spec:001-passenger-booking-mvp
```

---

## Key Files Reference

| File | Purpose |
| ---- | ------- |
| `specs/001-passenger-booking-mvp/spec.md` | Feature specification with user stories and requirements |
| `specs/001-passenger-booking-mvp/plan.md` | Technical implementation plan |
| `specs/001-passenger-booking-mvp/research.md` | Research findings and technical decisions |
| `specs/001-passenger-booking-mvp/data-model.md` | Data entities and validation rules |
| `specs/001-passenger-booking-mvp/contracts/booking-api.ts` | TypeScript interfaces and Zod schemas |
| `specs/001-passenger-booking-mvp/quickstart.md` | Developer onboarding guide |
| `.specify/memory/constitution.md` | Project constitution with principles |

---

**Generated**: 2026-01-14
**Total Tasks**: 15
**Estimated Complexity**: Medium (MVP scope, free-tier services, client-side state)
