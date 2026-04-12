# PRD: Dojo Frontend - Phase 4 (Sensei Dashboard / Admin)

**Document Version:** 1.0
**Date:** 2026-04-03
**Author(s)**: Antigravity AI
**Project Lead**: Gentleman Programming (Architect)

---

## 1. Executive Summary

- **Project Title**: Dojo Sensei Dashboard
- **Brief Overview**: This phase implements an administrative section for users with the `ADMIN` role. Its primary feature is allowing administrators to invoke the automatic generation of training sessions based on class recurrent rules within a specified date range.
- **Key Outcome/Goal**: Administrators can manually trigger the generation of upcoming sessions without interacting directly with the backend, effectively populating the core calendar.

---

## 2. Problem Statement & Opportunity

### 2.1. The Problem
Dojo staff currently have no interface to trigger the batch generation of sessions. If the cron job is inactive, the front-end 'Training Mat' appears empty.

### 2.2. The Opportunity
By providing a secure `/admin` gateway, we allow staff to instantly populate the timetable, creating a robust end-to-end flow from blueprint logic through to user enrollment.

---

## 3. Project Goals & Vision

### 3.1. Project Goals (SMART)
- **Goal 1**: Protect the `/admin` path logically by validating the user session role inside a new `AdminGuard` component.
- **Goal 2**: Construct a control panel UI allowing input for `startDate` and `endDate` parameters.
- **Goal 3**: Handle `POST /sessions/generate` requests with informative feedback handling upon successful population, rendering toast/notification.

---

## 4. Target Audience & Users

- **Primary Persona**: Dojo Administrators, Staff, or Sensei (`role === 'ADMIN'`).

---

## 5. Scope & Features

### 5.1. In-Scope Features
- **Admin Guard Component**: Middleware analog for `react-router-dom` assessing the `User.role`.
- **Sensei Dashboard**: Form interface specifically hooked to `/sessions/generate`.
- **Navbar Integration**: Dynamic link rendering depending on role context.

### 5.2. Out-of-Scope
- Complex dynamic creation flows for disciplines and classes via UI (Requires deeper CRUD logic, deferred to future expansion beyond the core feature set outline).

---

## 6. Success Metrics & KPIs
- **North Star**: Admins successfully generate sessions, populating the main dashboard seamlessly.
- **KPIs**: Zero non-admin users able to navigate to `/admin`.

---

## 7. Design & Technical Considerations

### 7.1. UX/UI
- Re-use the existing `glass-card` design language to construct the admin console.
- Native HTML `<input type="date">` serves cross-browser functional standards efficiently.

### 7.2. Tech Stack
- React Router Dom wrapping logic.
- Custom `fetchClient` (api.ts) mapping to backend validation errors (e.g., date mismatches in generation overlap rules).
