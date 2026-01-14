<!--
Sync Impact Report
==================
Version Change: INITIAL → 1.0.0
Modified Principles: N/A (initial creation)
Added Sections:
  - All sections (Specification-First, Test-First, User Experience, Performance,
    Observability, Code Quality, Security & Privacy, Scalability)
Removed Sections: N/A
Templates Updated:
  ✅ plan-template.md - Constitution Check section verified compatible
  ✅ spec-template.md - Requirements structure verified compatible
  ✅ tasks-template.md - Task categorization verified compatible
Follow-up TODOs: None
-->

# Project Constitution: Taxi Booking Web App

**CONSTITUTION_VERSION**: 1.0.0
**RATIFICATION_DATE**: 2026-01-14
**LAST_AMENDED_DATE**: 2026-01-14

## Overview

This constitution defines the non-negotiable principles and development standards for the Taxi Booking Web App project. All features, implementations, and technical decisions MUST align with these principles.

**Project Context**:
- **Domain**: Simple taxi booking web application
- **Tech Stack**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL + Auth)
- **Architecture**: Full-stack web application with server-side rendering
- **Target Users**: Passengers needing to book taxi rides

## Principles

### 1. Specification-First Development

**Rule**: All features MUST be fully specified in `spec.md` before any implementation begins. The specification MUST include:

- Prioritized user stories (P1, P2, P3) where each story is independently testable
- Clear acceptance scenarios using Given-When-Then format
- Functional requirements with FR-XXX identifiers
- Measurable success criteria
- Edge cases and error scenarios

**Rationale**: Specification-first prevents rework, ensures stakeholder alignment, and enables independent testing and delivery of user stories. It reduces technical debt by forcing clear thinking before coding.

**Violations Justification Required**: NONE. No exceptions permitted.

---

### 2. Test-First Quality Assurance

**Rule**: Test cases MUST be written before implementation code when tests are explicitly requested for a feature. Tests MUST:

- Be written and FAIL before implementation code (TDD cycle)
- Cover contract tests for API boundaries (Supabase interactions, external services)
- Cover integration tests for critical user journeys
- Be independently runnable and reproducible

**Rationale**: Test-first development ensures code is testable by design, provides executable documentation, and prevents regression. Contract tests catch integration issues early.

**Violations Justification Required**: If tests cannot be written first (e.g., exploratory work), document why in plan.md Complexity Tracking table and retroactively add tests before feature completion.

---

### 3. User Experience Consistency

**Rule**: User interfaces and interactions MUST maintain consistency across the application. All user-facing features MUST:

- Use the same component patterns and design language (Tailwind CSS utility conventions)
- Provide clear, immediate feedback for all user actions (loading states, errors, success)
- Support responsive design for mobile, tablet, and desktop viewports
- Follow accessibility best practices (semantic HTML, ARIA labels, keyboard navigation)

**Rationale**: Consistent UX reduces cognitive load, builds user trust, and ensures the application is usable across all devices and abilities.

**Violations Justification Required**: Document if a specific user story requires intentional UX divergence (e.g., special 3rd-party integration with different patterns).

---

### 4. Performance Standards

**Rule**: The application MUST meet the following performance metrics:

- **Initial Page Load**: Target < 2 seconds First Contentful Paint (FCP) on 3G
- **Time to Interactive**: Target < 3.5 seconds on mobile devices
- **API Response Time**: Supabase queries MUST respond in < 500ms (p95)
- **Bundle Size**: JavaScript bundles MUST stay under 250KB (gzipped) per route
- **Image Optimization**: All images MUST use Next.js Image component with optimization

**Rationale**: Performance directly impacts user engagement and conversion. Taxi booking is time-sensitive; slow performance loses customers.

**Violations Justification Required**: If a feature inherently requires more resources (e.g., complex map rendering), document optimization strategy and why targets cannot be met.

---

### 5. Observability & Monitoring

**Rule**: All features MUST include structured logging and metrics. Code MUST:

- Log critical events (user actions, errors, state changes) with context
- Use Supabase logging or integrated logging service (e.g., Logflare, Sentry)
- Include correlation IDs to trace user journeys across client and server
- Never log sensitive data (passwords, tokens, PII)

**Rationale**: Observability enables debugging production issues, understanding user behavior, and measuring feature success.

**Violations Justification Required**: Document if a specific module requires different logging approach (e.g., high-volume events needing sampling).

---

### 6. Code Quality & Maintainability

**Rule**: All code MUST adhere to strict quality standards:

- **TypeScript**: Strict mode enabled, no `any` types without justification, proper typing for all functions/components
- **Functional Components**: React components MUST be functional (no class components)
- **Clean Code**: Descriptive names, single responsibility, functions < 50 lines, files < 300 lines
- **Linting**: ESLint configured with Next.js rules, no warnings permitted in committed code
- **Formatting**: Prettier configured with consistent style (2-space indent, trailing commas)
- **Code Review**: All features require review (or self-review checklist for solo projects)

**Rationale**: High-quality code is easier to maintain, debug, and extend. Strict TypeScript catches errors at compile time. Functional components align with React and Next.js 14 best practices.

**Violations Justification Required**: Document in code comments why a deviation is necessary (e.g., legacy library requiring `any` type).

---

### 7. Security & Privacy

**Rule**: Security is non-negotiable. All features MUST:

- Use Supabase Auth for authentication (no custom auth implementations)
- Implement row-level security (RLS) policies in Supabase for all data access
- Validate all user input on both client and server sides
- Use environment variables for secrets (never hardcode API keys, tokens)
- Implement proper error handling without exposing sensitive system information
- Use HTTPS for all external API calls
- Sanitize user-generated content to prevent XSS attacks

**Rationale**: Taxi apps handle sensitive user data (locations, contact info, payment details). Security failures damage trust and can have legal consequences.

**Violations Justification Required**: NONE. No exceptions to security principles permitted.

---

### 8. Scalability & Data Management

**Rule**: Architecture and data design MUST support growth. Implementation MUST:

- Use Supabase PostgreSQL with proper indexing for frequently queried columns
- Implement pagination for lists (never fetch unlimited data)
- Use Next.js caching strategies (ISR, revalidate) for semi-static content
- Design database schema with normalization to avoid redundancy
- Use connection pooling and query optimization for Supabase interactions
- Plan for data retention and archival (e.g., old ride history)

**Rationale**: A successful taxi app will grow in users and rides. Poor scalability leads to downtime and data issues as traffic increases.

**Violations Justification Required**: Document if a specific feature requires denormalization or different approach for performance reasons.

---

## Governance

### Amendment Procedure

1. Propose amendment via issue or discussion with clear rationale
2. Update constitution following semantic versioning rules
3. Increment version:
   - **MAJOR**: Remove or redefine principles (backward incompatible)
   - **MINOR**: Add new principle or section (backward compatible)
   - **PATCH**: Clarifications, wording improvements, non-semantic changes
4. Update `LAST_AMENDED_DATE` to date of change
5. Sync changes to all dependent templates (plan-template.md, spec-template.md, tasks-template.md)

### Versioning Policy

- **MAJOR version** (X.0.0): Principle removed or fundamentally redefined
- **MINOR version** (0.X.0): New principle added or existing principle significantly expanded
- **PATCH version** (0.0.X): Clarifications, typo fixes, formatting improvements

### Compliance Review

- **Pre-Implementation**: All features MUST pass Constitution Check in plan.md
- **Post-Implementation**: Verify compliance before marking feature complete
- **Periodic Audit**: Review constitution quarterly for relevance and alignment with project needs

### Complexity Tracking

If any principle violation is necessary, document in plan.md Complexity Tracking table:

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [Principle violated] | [Specific requirement] | [Why simpler approach insufficient] |

Complexity justifications require explicit approval in the plan.md before implementation.

---

## Constitution Enforcement

This constitution is enforced through:

1. **Plan Template Gate**: Constitution Check in plan.md blocks implementation until compliance verified
2. **Task Generation**: Tasks template includes principle-driven tasks (e.g., [P] flag for principle-aligned tasks)
3. **Spec Template**: Specification template requires user stories and acceptance criteria aligned with principles

Any feature that cannot comply with this constitution must either:
- Redesign to comply, OR
- Amend the constitution through the formal governance process

---

**This constitution serves as the foundation for all development decisions. When in doubt, refer to these principles and their rationales.**
