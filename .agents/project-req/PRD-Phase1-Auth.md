# PRD: Dojo Frontend - Phase 1 (Foundation & Auth)

**Document Version:** 1.0
**Date:** 2026-04-03
**Author(s)**: Antigravity AI
**Project Lead**: Gentleman Programming (Architect)

---

## 1. Executive Summary

- **Project Title**: Dojo Management Frontend Entrance
- **Brief Overview**: This phase establishes the core architecture, design tokens, and secure authentication flow for the Dojo Management application, integrating with the JWT-based backend.
- **Key Outcome/Goal**: A fully authenticated user can reach a responsive, premium-looking landing/dashboard area.

---

## 2. Problem Statement & Opportunity

### 2.1. The Problem
Users currently have a functional backend but no visual way to interact with the Dojo. The lack of a secure, themed entrance prevents any user adoption.

### 2.2. The Opportunity
Create a "WOW" first impression through high-end web design (glassmorphism, vibrant colors) while ensuring a secure and scalable frontend foundation.

---

## 3. Project Goals & Vision

### 3.1. Project Goals (SMART)
- **Goal 1**: Setup React Router with protected routes within 1 hour.
- **Goal 2**: Implement a responsive Login/Register flow that persists JWT in `localStorage` securely.
- **Goal 3**: Achieve a "Premium" Lighthouse score for accessibility and performance.

---

## 4. Target Audience & Users

- **Primary Persona**: Dojo Students (Members) who need to login quickly on mobile/desktop.
- **Secondary Persona**: Administrators who need secure access to management tools.

---

## 5. Scope & Features

### 5.1. In-Scope Features
- **Project Scaffolding**: Atomic/Modular directory structure.
- **Global Design System**: CSS Variables for themes (Light/Dark).
- **Authentication**:
  - `POST /auth/login` integration.
  - `AuthContext` for global user state.
- **Main Layout**: Responsive Shell with Navigation.

### 5.2. Out-of-Scope (Phase 1)
- Calendar view.
- Real-time enrollment.
- Admin dashboard modules.

---

## 6. Success Metrics & KPIs
- **North Star**: "Time-to-Auth" (Success rate of login attempts).
- **KPIs**:
  - Auth token persistence success rate (100%).
  - Initial load time < 2s.

---

## 7. Design & Technical Considerations

### 7.1. UX/UI
- **Design System**: Use `index.css` with a focus on "Glassmorphism" for cards and "Vibrant Accents" for primary actions.

### 7.2. Tech Stack
- Vite + React + TypeScript.
- Axios for API.
- React Router Dom v6+.

---

## 8. Assumptions & Risks
- **Assumption**: `bg-dojo` is running locally at `:3000`.
- **Risk**: Potential CORS issues between `:5173` (Vite) and `:3000` (API). Mitigation: Configure CORS in the backend or use a proxy in Vite.
