# Feature Specification: Passenger Booking Interface (MVP)

**Feature Branch**: `001-passenger-booking-mvp`
**Created**: 2026-01-14
**Status**: Draft
**Input**: User description: "Feature: Passenger Booking Interface (MVP). User can see a map, input pickup and drop-off locations, calculate estimated price, and book a ride with searching animation. No login required."

## User Scenarios & Testing

### User Story 1 - View Map and Enter Locations (Priority: P1)

A passenger opens the booking application and sees an interactive map displaying their current area. They enter pickup and drop-off locations to request a ride.

**Why this priority**: This is the core user journey - without map viewing and location input, no booking can occur. This represents the minimum viable product for passenger booking.

**Independent Test**: Can be fully tested by opening the application, viewing the map, and entering two locations. The map must render and locations must be accepted by the interface.

**Acceptance Scenarios**:

1. **Given** the passenger opens the booking page, **When** the page loads, **Then** an interactive map is displayed centered on a default location
2. **Given** the map is displayed, **When** the passenger clicks on the map, **Then** a marker appears at the clicked location
3. **Given** the map is displayed, **When** the passenger types in the "Pickup Location" field, **Then** location suggestions appear based on input
4. **Given** the map is displayed, **When** the passenger types in the "Drop-off Location" field, **Then** location suggestions appear based on input
5. **Given** both locations are entered, **When** valid addresses are provided, **Then** both locations are visually marked on the map with distinct markers

---

### User Story 2 - View Estimated Price (Priority: P1)

A passenger enters pickup and drop-off locations and sees an estimated fare for their trip before booking.

**Why this priority**: Price transparency is essential for user trust and conversion. Users need to know the cost before committing to a booking. This is part of the MVP core flow.

**Independent Test**: Can be tested by entering any two valid locations and verifying the estimated price appears and updates dynamically.

**Acceptance Scenarios**:

1. **Given** pickup and drop-off locations are entered, **When** both locations are valid, **Then** an estimated price is displayed to the passenger
2. **Given** the locations are 5km apart, **When** the distance is calculated, **Then** the estimated price shows 50,000 VND (5km × 10,000 VND/km)
3. **Given** the passenger changes the pickup location, **When** a new location is selected, **Then** the estimated price updates automatically
4. **Given** the estimated price is displayed, **When** either location is invalid or missing, **Then** the price display shows an error state or is hidden
5. **Given** the distance is 0km (same location), **When** pickup equals drop-off, **Then** the system shows a validation error requesting different locations

---

### User Story 3 - Book Ride and See Driver Search (Priority: P1)

A passenger confirms their booking by clicking "Book Now" and sees visual feedback indicating the system is searching for an available driver.

**Why this priority**: The booking action is the conversion point. Without successful booking submission and feedback, the user journey is incomplete. This completes the MVP flow.

**Independent Test**: Can be tested by entering locations, verifying price appears, clicking "Book Now", and observing the searching animation and confirmation state.

**Acceptance Scenarios**:

1. **Given** valid pickup and drop-off locations are entered with estimated price displayed, **When** the passenger clicks "Book Now", **Then** a "Searching for driver..." animation is displayed
2. **Given** the searching animation is running, **When** the search completes, **Then** the passenger sees a confirmation message with booking details
3. **Given** the searching animation is displayed, **When** the search is in progress, **Then** the passenger cannot submit another booking
4. **Given** locations are not entered, **When** the passenger clicks "Book Now", **Then** the button is disabled or shows a validation error
5. **Given** the booking is confirmed, **When** the confirmation appears, **Then** the passenger sees a summary including locations, estimated price, and a booking reference

---

### Edge Cases

- What happens when the passenger enters an invalid or unrecognized address?
- What happens when network connectivity is lost during the booking process?
- What happens when the distance calculation fails or returns an error?
- What happens if the passenger clicks "Book Now" multiple times rapidly?
- How does the system handle extremely long distances (e.g., cross-city or intercity trips)?
- What happens when the map fails to load or initialize?
- What happens if the estimated price exceeds a reasonable maximum (e.g., > 1,000,000 VND)?
- What happens when the passenger enters locations outside the serviceable area?

## Requirements

### Functional Requirements

- **FR-001**: System MUST display an interactive map on the booking page
- **FR-002**: System MUST allow passengers to enter pickup location via text input or map selection
- **FR-003**: System MUST allow passengers to enter drop-off location via text input or map selection
- **FR-004**: System MUST calculate and display the distance between pickup and drop-off locations
- **FR-005**: System MUST calculate estimated price using the formula: distance (km) × 10,000 VND/km
- **FR-006**: System MUST display the estimated price in VND currency format
- **FR-007**: System MUST provide visual feedback when estimated price updates
- **FR-008**: System MUST validate that pickup and drop-off locations are different
- **FR-009**: System MUST enable the "Book Now" button only when both locations are valid and different
- **FR-010**: System MUST display a "Searching for driver..." animation when booking is submitted
- **FR-011**: System MUST display a booking confirmation with summary details when search completes
- **FR-012**: System MUST generate a unique booking reference for each successful booking
- **FR-013**: System MUST display validation messages for invalid or missing locations
- **FR-014**: System MUST prevent duplicate booking submissions while searching is in progress
- **FR-015**: System MUST handle network errors gracefully with user-friendly error messages

### Key Entities

- **Booking Request**: Represents a passenger's ride request containing pickup location, drop-off location, estimated price, and unique reference
- **Location**: Represents a geographic point with address information that can be displayed on a map
- **Estimated Price**: Represents the calculated fare based on distance between pickup and drop-off locations

## Success Criteria

### Measurable Outcomes

- **SC-001**: Passengers can complete a booking request in under 60 seconds from page load to confirmation
- **SC-002**: Map renders and is interactive within 3 seconds on standard mobile networks (3G)
- **SC-003**: Estimated price appears within 2 seconds after both locations are entered
- **SC-004**: 95% of users successfully complete a booking on their first attempt without errors
- **SC-005**: Booking confirmation appears within 5 seconds after clicking "Book Now"
- **SC-006**: Zero user login required - 100% of users can access the booking interface without authentication
- **SC-007**: Validation errors are clear and actionable - users understand what to fix 90% of the time
- **SC-008**: The interface works on mobile, tablet, and desktop viewports with consistent functionality

### Assumptions

- Map provider will be a free tier solution (e.g., Leaflet with OpenStreetMap) to avoid API key requirements in MVP
- Distance calculation will use straight-line (as-the-crow-flies) distance for MVP simplicity
- Driver search is a mock simulation - no actual driver matching occurs in this MVP
- No payment processing is required - price estimation is for display only
- Booking data is stored temporarily in memory or local state for the session
- "Searching for driver..." animation has a fixed duration (e.g., 3-5 seconds) before showing confirmation
- Geolocation API will be used to detect user's current location as default pickup location option
- Location autocomplete/suggestions will use a free geocoding service or simple text input for MVP

## Previous work

No previous features or tasks exist in the issue tracker. This is the first feature for the Taxi Booking Web App project.
