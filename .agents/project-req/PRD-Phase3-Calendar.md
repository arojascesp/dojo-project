# PRD: Dojo Frontend - Phase 3 (Calendar & Enrollments)

**Document Version:** 1.0
**Date:** 2026-04-03
**Author(s)**: Antigravity AI
**Project Lead**: Gentleman Programming (Architect)

---

## 1. Executive Summary

- **Project Title**: Dojo Calendar & Enrollment System
- **Brief Overview**: This phase introduces the core interactive value of the application: allowing students to view the actual training calendar (concrete sessions) and enroll in them.
- **Key Outcome/Goal**: Users can successfully book a spot in a training session, with appropriate business rule feedback (e.g., tier requirements, capacity).

---

## 2. Problem Statement & Opportunity

### 2.1. The Problem
Students can view abstract blueprints (Classes) but cannot see the actual schedule of occurrences (Sessions) or book a spot for themselves.

### 2.2. The Opportunity
A functional, visually pleasing calendar provides immediate utility. By enforcing Dojo rules locally before calling the API (optimistic feedback), we create a high-end application feel.

---

## 3. Project Goals & Vision

### 3.1. Project Goals (SMART)
- **Goal 1**: Develop the `SessionsCalendar` to query `GET /sessions` with `fromDate` and `toDate` within the next week by default.
- **Goal 2**: Implement the `POST /enrollments` integration with immediate UI state changes (from "Enroll" to "Enrolled").
- **Goal 3**: Handle and display error toast/messages for capacity and tier restrictions gracefully.

---

## 4. Target Audience & Users

- **Primary Persona**: Dojo Students (Members).

---

## 5. Scope & Features

### 5.1. In-Scope Features
- **Session Fetching**: Time-boxed session retrieval using `date-fns`.
- **Calendar UI**: A vertical list grouped by day or a simple grid of upcoming sessions. (Given standard web interfaces, grouped by day is optimal).
- **Enrollment Action**: Button with loading states and local optimistic updates (increment capacity on screen).
- **Routing**: Setup `/sessions` route.

### 5.2. Out-of-Scope (Phase 3)
- Session Generation (Admin feature, deferred to Phase 4).
- Canceling an enrollment (Requires backend API support, not part of initial spec).

---

## 6. Success Metrics & KPIs
- **North Star**: Enrollment Completion Rate.
- **KPIs**: Zero unhandled promise rejections on enrollment failures.

---

## 7. Design & Technical Considerations

### 7.1. UX/UI
- **Feedback**: Immediate visual feedback standard (Toasts or inline alerts) when an enrollment fails due to tier/capacity.
- **Grouped Display**: Use standard date grouping (e.g., "Monday, April 5th") to avoid overwhelming the user.

### 7.2. Tech Stack
- `date-fns` for robust date manipulation and grouping.
- `api.ts` (Native Fetch Client).
