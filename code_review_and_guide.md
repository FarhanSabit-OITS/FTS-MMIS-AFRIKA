# Technical Architecture & Client Meeting Report
**Date:** January 23, 2026
**Subject:** Citadel NexGen Web App - Phase 1 Implementation Review

---

## 1. High-Level Architecture
The application is built on a modern **Monorepo** architecture using **TurboRepo** and **pnpm**. This ensures tight coupling between the Core Logic and the platform-specific apps (Web/Mobile/API).

### Workspace Breakdown
- `apps/web`: The React-based Citadel NexGen Portal (Vite + TanStack).
- `apps/api`: The NestJS Backend (PostgreSQL + TypeORM).
- `packages/core`: Shared business logic, interfaces, and security configurations.

---

## 2. Advanced Routing System
We transitioned to **TanStack Router**, providing a typesafe, file-based routing system that scales better than traditional React Router implementations.

### Implementation Details
- **Location:** [apps/web/src/routes/](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/routes/)
- **Key Feature:** Code-splitting and automatic route-tree generation.

```mermaid
graph TD
    A["Root (__root.tsx)"] --> B["Onboarding Layout"]
    A --> C["User Layout (Authenticated)"]
    B --> D["Login (/login)"]
    B --> E["Callback (/callback)"]
    C --> F["Dashboard (/dashboard)"]
    C --> G["Settings (/settings)"]
```

### Source Code Deep Dive: `__root.tsx`
**Path:** [__root.tsx](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/routes/__root.tsx)
The root route injects the `AuthContext` into the entire route tree, allowing every page to access user state without re-fetching.

```typescript
export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <>
      <Outlet /> {/* Renders children based on current path */}
      <TanStackRouterDevtools />
    </>
  ),
})
```

---

## 3. Session & Token Management (Tab-Level Isolation)
One of the most complex features implemented is the **Tab-Level Session Handling**. 

### The Challenge
Standard `localStorage` shares state across all tabs, which can lead to "session bleeding" or account mix-ups in multi-window usage. We use a hybrid approach.

### The Algorithm
1.  **Isolation:** Each tab generates a unique `app_session_id`.
2.  **Storage:** User data is stored in `sessionStorage` (isolated per tab) but bridged to `localStorage` for synchronization events.

```mermaid
sequenceDiagram
    participant Tab A
    participant LocalStorage
    participant Tab B
    
    Note over Tab A: User Logged In
    Tab A->>LocalStorage: Update "citadel_user"
    LocalStorage-->>Tab B: Trigger 'storage' event
    Tab B->>Tab B: Sync local state with new user data
    Note over Tab B: UI Updates Instantly
```

### Source Code: `AuthProvider` Sync Logic
**Path:** [auth-provider.tsx](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/providers/auth-provider.tsx)

```typescript
// Line 53-73: Cross-tab Synchronization
useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === makeStorageKey(USER_BASE_KEY)) {
            if (!e.newValue) {
                // Logged out in another tab -> Force redirect
                setUser(null);
                window.location.href = "/login";
            } else {
                // Logged in/Updated in another tab -> Sync state
                const validatedUser = safeParseUser(JSON.parse(e.newValue));
                setUser(validatedUser);
            }
        }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
}, []);
```

---

## 4. Dynamic "Fitting Room" Menu Logic
The top navigation bar is fully responsive and adjusts visible items based on available pixels, not just screen breakpoints.

### Logic Flow
1.  **Permission Check:** Filter items by user `securityPoints`.
2.  **Priority Hiding:** "Internal Transfers" is placed last to be the first sacrificed.
3.  **Fitting Room:** A `ResizeObserver` measures container width in real-time.

**Path:** [top-strip-menu.tsx](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/components/top-strip-menu.tsx)

```typescript
// Calculate how many items fit alongside the "More" button
const calculateVisibleItems = () => {
    const containerWidth = containerRef.current.offsetWidth;
    const availableWidth = containerWidth - MORE_BUTTON_WIDTH;
    let currentWidth = 0;
    let count = 0;

    for (let i = 0; i < filteredItems.length; i++) {
        let itemWidth = (label.length * charWidth) + GAP_WIDTH;
        if (currentWidth + itemWidth <= availableWidth) {
            currentWidth += itemWidth;
            count++;
        } else { break; }
    }
    setVisibleCount(count);
};
```

---

---

## 5. API Connectivity (REST & Interceptors)
The application uses **Axios** for traditional RESTful communication. To ensure security, every request is automatically signed with the user's Casdoor token.

### Interceptor Logic: `axios.ts`
**Path:** [axios.ts](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/lib/axios.ts)
We use a **Request Interceptor** to intercept outgoing calls and inject the Bearer token. This prevents developers from forgetting to send credentials manually.

```typescript
// Automatic Authorization Injection
api.interceptors.request.use((config) => {
  const token = getCasdoorToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 6. GraphQL Architecture
For complex data fetching, we utilize **GraphQL** powered by **NestJS** and **Apollo**. This allows the frontend to request "exactly what it needs" rather than over-fetching data.

### The Resolver Pattern
**Path:** [auth.resolver.ts](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/api/src/auth/resolvers/auth.resolver.ts)
Resolvers act as the "Traffic Controllers" for GraphQL. They define how data is fetched or modified.

-   **VerifyToken (Mutation)**: Handles the initial handshake after Casdoor login.
-   **Me (Query)**: Fetches the current user profile.
-   **Health (Query)**: Real-time service status check.

```mermaid
sequenceDiagram
    participant UI as Frontend (React)
    participant API as Backend (GraphQL)
    participant DB as Postgres
    UI->>API: Mutation: verifyToken(token)
    API->>API: Validate Token (JWKS)
    API->>DB: Sync User Record
    API-->>UI: Return User Profile
```

---

## 7. State Management & Hooks
We use a clean separation of concerns:
- **`AuthProvider`**: Manages session state and Casdoor communication.
- **`useAuth`**: Custom hook providing a clean API for components to access user data.
- **TanStack Query**: Handles server-side state (API calls, caching, error handling).

**Path:** [use-auth.ts](file:///c:/OITS/INFINET/Coderepo/OITS_POC/apps/web/src/hooks/use-auth.ts)
```typescript
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
```

---

## 8. Premium UI Refinements
- **Color Palette:** Shifted to a professional monochrome (Black/White/Gray) theme.
- **Interactions:** Subtle `1px outline` and smooth transitions for a premium, lightweight feel.
- **Reordering:** Optimized chronology ("Administration" next to "Dashboard") for business efficiency.

---

## 9. Technical Glossary (PM Jargon Buster)
Use these explanations if a PM asks about the "inner workings" of the codebase.

| Term | Simple Definition | Our Implementation |
| :--- | :--- | :--- |
| **Hooks** | Specialized React functions that let you "hook" into app logic. | `useAuth()`: A central hook that components use to check if a user is logged in or has permissions. |
| **State Management** | How the app "remembers" information (like who is logged in) across different pages. | We use the **Context API** (standard React) to keep user data as a "Single Source of Truth." |
| **Session** | A temporary storage of your identity while the browser tab is open. | We use a **Hybrid Session** strategy. `sessionStorage` keeps tabs isolated, while `localStorage` helps sync them. |
| **Router / Routes** | The "GPS" of the app. It decides which component to show based on the URL. | **TanStack Router**: A modern, high-performance router that prevents broken links before they happen. |
| **GraphQL Query** | Asking for data (Read-only). | `Query me`: Fetches your profile information from the database. |
| **GraphQL Mutation** | Changing or verifying data (Write/Execute). | `Mutation verifyToken`: Takes a login token and registers/updates the user in our system. |
| **Resolver** | The backend function that "resolves" or fulfills a GraphQL request. | Found in `auth.resolver.ts`; it connects the API request to the actual database/logic. |
| **Axios / Interceptor** | The "Messenger" that speaks to the server, and the "Inspector" who stamps requests with your token first. | Handles token injection automatically in `axios.ts`. |
| **Monorepo** | A "single warehouse" containing multiple projects (Web, Mobile, API). | Powered by **TurboRepo** to make building and deploying all apps faster and more consistent. |
| **Security Point** | A specific "key" or permission required to see a feature. | Defined in `@repo/core`. If you don't have the key, the menu item simply doesn't appear. |

---

## 10. Summary for Stakeholders
- **API Efficiency**: GraphQL ensures high performance by reducing data transfer size.
- **Security**: Mandatory token interception ensures all communication is encrypted and authenticated.
- **Reliability**: Type-safe routing and automated session syncing mean fewer errors.
- **User Experience**: Premium, responsive UI that feels smooth and professional on any device.

# Codebase Review & Status Report (v1 & v2)

This report provides a technical analysis of the `v1` and `v2` demos for OITS Dhaka, highlighting their respective strengths, current status, and required improvements for production excellence.

## 1. Executive Summary

| Feature | v1 (One-Page Pro) | v2 (Multi-Page Enterprise) |
| :--- | :--- | :--- |
| **Architecture** | Monolithic SPA (Scrolling) | Modular SPA (`react-router-dom`) |
| **Target Use** | High-impact landing page | Scalable corporate website |
| **Current Status** | Production Ready (Bundled) | Production Ready (Bundled) |
| **SEO Strength** | Moderate (Dynamic Title hack) | Low (due to `HashRouter`) |
| **Performance** | Excellent (One-time load) | Good (Lazy loading enabled) |

## 2. Technical Architecture & Code Review

### v1: One-Page Professional
- **Concept**: A high-impact, single-page scrolling experience using `IntersectionObserver` to manage state and basic SEO.
- **Code Quality**: Clean and concise. The use of a single `App.tsx` makes it easy to maintain for small scale but difficult to extend.
- **Animations**: Superior visual polish with parallax and scroll-triggered transitions.
- **Crucial Changes**:
    - **Scalability**: Move component data out of `App.tsx` and `constants.ts` into a data layer or headless CMS for easier updates.

### v2: Multi-Page Enterprise
- **Concept**: A standard multi-page site with separate routes for Services, Portfolio, and About.
- **Code Quality**: More standardized React architecture. Uses `lazy` / `Suspense` which is excellent for load times as the site grows.
- **Navigation**: Uses `HashRouter`. While safe for cPanel, it is detrimental to modern SEO.
- **Crucial Changes**:
    - **Router Upgrade**: Transition to `BrowserRouter` with server-side `.htaccess` support (already added).

---

## 3. Crucial Changes Required

### 🎨 UI/UX Enhancements
1. **Image Optimization**: Both demos load high-res Unsplash images directly via URL. This causes "jank" and high LCP (Largest Contentful Paint).
    - *Fix*: Download, compress to `.webp`, and serve locally.
2. **Interactive Contrast**: Some "Glassmorphism" panels lack sufficient contrast against high-energy background images.
    - *Fix*: Increase backdrop-blur or add a subtle solid border.
3. **Accessibility (A11y)**:
    - Many icons lack `aria-hidden="true"`.
    - Form inputs in `Contact.tsx` need explicit `<label>` tags (not just placeholders) for screen readers.

### 🔍 SEO (Search Engine Optimization)
1. **Routing (v2)**: Switch from `HashRouter` to `BrowserRouter`. Google prefers clean URLs (`/services` vs `/#/services`).
2. **Meta Tags**: Both demos need a full suite of OpenGraph (OG) and Twitter meta tags for social sharing.
3. **Structured Data**: Add JSON-LD schema (e.g., `ProfessionalService` or `Corporation`) to help search engines understand the business nature.
4. **Missing Files**:
    - Add `robots.txt`.
    - Generate a dynamic `sitemap.xml`.

### ⚡ Performance
1. **Critical Assets**: Critical fonts (Inter) should be preloaded to avoid "Flash of Unstyled Text" (FOUT).
2. **Bundle Analysis**: Both projects import the entire `lucide-react` library (potentially). Ensure tree-shaking is working (Vite handles this well, but worth verifying).
3. **Data Splitting**: The `constants.ts` file (~11KB) is loaded on the initial chunk. For v2, separate page-specific data into different files or fetch them dynamically to reduce the entry bundle size.

---

## 4. Deployment Status

- **Build Pipeline**: Fixed. Projects no longer rely on brittle CDN links.
- **cPanel**: Ready. `.htaccess` handles routing issues.
- **Vercel**: Ready. `vite.config.ts` is compatible with Vercel's zero-config deployment.

## 5. Implementation Priority Roadmap

1. **Phase 1 (Critical)**: Local image optimization and SEO Meta Tag implementation.
2. **Phase 2 (UX)**: Accessibility audit and contrast adjustment for mobile devices.
3. **Phase 3 (Technical)**: Switch v2 to `BrowserRouter` and implement JSON-LD Schema.
