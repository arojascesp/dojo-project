# PRD: Dojo Frontend - Phase 2 (Core Browsing)

**Document Version:** 1.0
**Date:** 2026-04-03
**Author(s)**: Antigravity AI
**Project Lead**: Gentleman Programming (Architect)

---

## 1. Executive Summary

- **Project Title**: Dojo Catalog & Membership Showcase
- **Brief Overview**: This phase implements the core browsing experience, enabling students and potential members to view available Martial Arts (Disciplines), Class Blueprints, and Membership Tiers in a high-end visual format.
- **Key Outcome/Goal**: Users can seamlessly browse what the Dojo offers, motivating them to consider enrollment or tier upgrades.

---

## 2. Problem Statement & Opportunity

### 2.1. The Problem
Users can log in, but they arrive at an empty dashboard. They cannot see what disciplines are taught, what classes are available, or what membership tiers exist.

### 2.2. The Opportunity
By providing a visually striking "Scroll of Techniques" (Catalog) and a clear, pricing-table style representation of Membership Tiers, we increase the perceived value of the Dojo and encourage user engagement.

---

## 3. Project Goals & Vision

### 3.1. Project Goals (SMART)
- **Goal 1**: Implement the Disciplines fetching and rendering within 1 hour.
- **Goal 2**: Implement the Class Blueprints view linked to Disciplines.
- **Goal 3**: Construct a responsive, 3-column (on desktop) Pricing Grid for Membership Tiers.

---

## 4. Target Audience & Users

- **Primary Persona**: Dojo Students (Members) looking for classes or planning upgrades.

---

## 5. Scope & Features

### 5.1. In-Scope Features
- **Disciplines View**: Fetch from `GET /disciplines` and display as premium cards.
- **Classes View**: Fetch from `GET /classes` and display their schedules (recurrence rules).
- **Tiers View**: Fetch from `GET /tiers` and display as a comparative pricing/benefit table.
- **Dashboard Integration**: Replace the placeholder dashboard with routes to these new views.

### 5.2. Out-of-Scope (Phase 2)
- Enrolling in a specific calendar session (This is Phase 3).
- Creating/Editing disciplines or classes (This is Phase 4 - Admin).

---

## 6. Success Metrics & KPIs
- **North Star**: Feature Usage / Click-through rate on Disciplines.
- **KPIs**: Zero layout shifts during data fetching (Skeletons/Loaders).

---

## 7. Design & Technical Considerations

### 7.1. UX/UI
- **Design System Expansion**: Continue using `glass-card`. Introduce staggered entrance animations if possible for list items.

### 7.2. Tech Stack
- Vite + React + TypeScript.
- Custom `fetchClient` (api.ts).
- React Router Dom.

---

## 8. Assumptions & Risks
- **Assumption**: Endpoints `/disciplines`, `/classes`, and `/tiers` exist and return standard format `{ data: [...] }`.
