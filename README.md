# 💉 Vaccination Card Web (Frontend)

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-blue)
![Vite](https://img.shields.io/badge/Vite-7.x-purple)

---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Technologies and Tools](#-technologies-and-tools)
3. [Architecture and Patterns (Frontend)](#-architecture-and-patterns-frontend)
4. [Directory Structure](#-directory-structure)
5. [Design and Business Decisions (ADRs)](#-design-and-business-decisions-adrs)
6. [Getting Started Guide](#-getting-started-guide)
7. [Security and Access](#-security-and-access)

---

## 📋 Overview

The **Vaccination Card Web** is the user interface (Frontend) developed in React to consume the Vaccination Card Management API. The main objective is to provide an intuitive and responsive interface for:

1.  **Patient Management:** Registration, editing, and listing.
2.  **Card Visualization:** Display of the vaccine matrix per patient.
3.  **Dose Registration and Reversal:** Recording and correction of applied doses.
4.  **Vaccine Catalog (Admin):** CRUD for managing the catalog of immunizations.

---

## 🚀 Technologies and Tools

The project uses a modern web development stack, focused on performance and typing.

| Technology | Version | Purpose | Main Advantage |
| :--- | :--- | :--- | :--- |
| **React** | `^19.2.0` | Main library for building the user interface. | Development based on declarative components. |
| **TypeScript** | `~5.9.3` | Adds static typing, increasing code robustness and maintainability. | **Robustness and Reduced Bugs in Production.** |
| **Vite** | `^7.2.4` | Build tool and ultra-fast development server. | **Performance (DX - Developer Experience).** |
| **Tailwind CSS** | `^4.1.17` | Utility-first CSS framework for fast and responsive styling. | **Development Speed and Consistent Styling.** |
| **Axios** | `^1.13.2` | Promise-based HTTP client for communication with the REST API. | Ease of using *interceptors* (for JWT). |
| **React Router DOM** | `^7.9.6` | Route management and navigation within the application. | Optimized navigation and route protection. |
| **Sonner** | `^2.0.7` | Modern *Toasts* system (alerts/notifications) for user feedback. | **UX and Visual Consistency.** |

---

## 🏛️ Architecture and Patterns (Frontend)

The Frontend architecture focuses on **Separation of Concerns (SoC)** for scalability and testability.

### Component Patterns

| Pattern | What It Is | Why It Was Used | Benefit |
| :--- | :--- | :--- | :--- |
| **Functional Components and Hooks** | Exclusive use of React's modern syntax. | To keep the code cleaner and encourage the use of custom hooks, which encapsulate state logic. | **Simplicity and Logic Reusability.** |
| **Presentation vs. Container** | Separation between components that **only render** (Presentation) and components that **manage state and call the API** (Container/Page). | Implements the Smart/Dumb Components pattern, ensuring UI components are purely functional and reusable. | **Testability and Reusability.** |

### State and Logic Management

| Pattern/Tool | What It Is | Why It Was Used | Benefit |
| :--- | :--- | :--- | :--- |
| **Context API (`AuthContext`)** | Global management of non-mutable data with low update frequency (Authentication, Permissions). | To avoid **Prop Drilling** (manually passing props through many levels). | **Global Access and Cleaner Code.** |
| **Custom Hooks** | React functions that encapsulate API call logic and local state manipulation (Ex: `usePersonCRUD`). | Keeps Page Components clean, focused only on rendering, with business logic isolated. | **Logic Separation and Reusability** (DRY principle). |

### API Communication

| Pattern/Tool | What It Is | Why It Was Used | Benefit |
| :--- | :--- | :--- | :--- |
| **Service Modules (`src/api/person.ts`)** | API functions grouped by resource/entity. | Isolates the complexity of HTTP communication, making API changes easy to manage centrally. | **Maintainability and Centralized Configuration.** |
| **Axios with JWT Interceptor** | Axios configuration to automatically inject the JWT token into the `Authorization` header. | Ensures all communication with the API, after login, is protected, without code repetition. | **Consistent Security and Simplicity.** |

---

## 📂 Directory Structure

The `src/` directory structure is organized by responsibility:

```text
src/
├── api/              # Service modules (PersonService, VaccineService) and Axios Configuration.
├── components/       # Reusable React components (Buttons, Modals, Layouts).
│   ├── common/      # Generic layouts and elements (Header, Sidebar, ModalWrapper).
│   └── modals/      # Form and confirmation modals (ModalPersonForm, ConfirmationModal).
├── context/         # Global Context (AuthContext for authentication and permissions).
├── hooks/           # Encapsulated business logic and state (usePersonCRUD, usePersonCard).
├── pages/           # Page components (DashboardPage, PersonCardPage, LoginPage).
├── router/          # React Router DOM configuration and route protection (AppRouter).
├── types/           # TypeScript type definitions (DTOs, Enums).
└── utils/           # Utility functions (Ex: vaccineRules.ts).
```

## 🧠 Design and Business Decisions (ADRs)

In this section, we document the strategic choices made in the Frontend to optimize **usability**, **performance**, and **adherence to the API's business rules**.

### 1. Feedback Centralization (Toasts)

* **The Problem:** Providing asynchronous feedback (**success**, **error**, **warning**) after each CRUD operation requires each form component or button to manage its own notification.
* **The Decision:** We use the `<Toaster />` component from **Sonner** in `DefaultLayout.tsx` and centralize the `toast.success/error/warning` call directly in the functions that execute the API (Ex: `ModalPersonForm.tsx`, `ModalVaccinationForm.tsx`).
* **Why:**
    * **Cohesion:** Keeps feedback logic close to the API mutation logic.
    * **Simplicity:** Removes the responsibility of managing complex notification states from **all** form components.
    * **Visual Consistency:** All notifications have the same style.

### 2. Confirmation Delegation (Reversal and Deletion)

* **The Problem:** Avoiding native browser alerts (`window.confirm`) for destructive actions (Ex: **Dose Reversal** or **Patient Deletion**).
* **The Decision:** We created the `ConfirmationModal.tsx` component and integrated it into the flow. It manages the visual confirmation and only calls the API function (`onConfirm`) after user acceptance.
* **Why:**
    * **Full UX Control:** The custom modal is styled, non-blocking, and follows the application's design.
    * **Controlled Flow:** Ensures a **modern UX** and manages the asynchronous flow before the destructive API call.

### 3. Dynamic Vaccine Matrix (Data-Driven UX)

* **The Problem:** The vaccination schedule can vary (1 dose, 5 doses, etc.). The Frontend should not have hardcoded rules for the matrix.
* **The Decision:** The `PersonCardPage.tsx` component and the `usePersonCard.ts` hook render the dose matrix, where the applicability rule (`isDoseInSchedule`) is determined by the vaccine's **`maxDoses`** property, dynamically loaded from the API.
* **Why:**
    * **Business Flexibility:** Allows changes to the vaccination schedule to be made **only in the Backend**, without needing to change the Frontend code.
    * **Clean UX:** Avoids visual confusion of displaying "MISSING" or "EMPTY" slots for doses that **do not exist** in that immunization's schedule.

### 4. Data Update Strategy (Agility vs. Consistency)

* **The Problem:** After a mutation (`POST`/`PUT`), the local state must be updated.
* **The Decision:**
    * **Reload Everything (Fetch on Success):** Used for **complex** updates (Ex: `updateDose`). This ensures data is **100% consistent** with the Backend.
    * **State Mutation (Optimistic):** Used for **simple** operations (Ex: `createPerson`). Adds the new item directly to the list.
* **Why:**
    * **Guaranteed Consistency:** The *refetch* in complex operations prevents inconsistent states.
    * **Better Perceived Performance:** Optimistic mutation in simple operations provides an instant response to the user, improving perceived agility.

---

## ⚡ Getting Started Guide

The Frontend depends on the **Backend API** to function. Make sure the API (`VaccinationCard.Api`) is running on port `5205` (as configured in `src/api/http.ts`).

### 🛠️ Prerequisites

* **Node.js (v18+)** and **npm** (or yarn/pnpm).
* **Backend API** running at `http://localhost:5205`.

### 🚀 How to Run (Step by Step)

1.  **Clone the Repository:**
   
    Use **`git clone`** to download the source code to your machine. **Replace the URLs and directory names with your actual values:**
   
    ```bash
    git clone https://github.com/MurilloLS/vaccination-card-web.git
    cd vaccination-card-web
    ```

2.  **Install Dependencies:**

    ```bash
    npm install
    ```

3.  **Start the Development Server (Vite):**

    ```bash
    npm run dev
    ```

4.  **Access:**
    * Open your browser at the address indicated in the terminal (usually `http://localhost:5173`).

---

## 🔒 Security and Access

The web application implements **Role-Based Access Control (RBAC)** on the client side:

* **Protected Routes:** The `AppRouter.tsx` uses the `AuthContext` to apply `ProtectedRoute` and `AdminRoute`, ensuring only **authenticated** users or **administrators** (respectively) can access certain pages (Ex: `/catalog`).
* **UI Permissions:** The visibility of critical buttons (Ex: "Delete Patient" or "Delete Vaccine") is controlled by the **`isAdmin`** flag from the `useAuth()` hook.

### Test Credentials

To test the different permissions, use the credentials injected by the Backend API's **Data Seeding**:

| Profile | Username | Password | Frontend Permissions |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin` | `admin123` | Full access, including Vaccine Catalog, Patient Deletion, and Dose Reversal. |
| **USER** | (Create via `/register`) | (Any) | Operational access: Patient Listing, Viewing and Recording/Editing Doses. |
