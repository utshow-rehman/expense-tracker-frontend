# Layout Structure Documentation

## Overview
This project uses a two-layout architecture to separate authenticated and unauthenticated user experiences.

## Layouts

### 1. Auth Layout (`/auth`)
**Purpose:** For unauthenticated users (login, register, forgot password, etc.)

**Location:** `src/app/core/layouts/auth-layout/`

**Features:**
- Clean, centered design with gradient background
- No navigation/sidebar
- Optimized for authentication forms

**Routes:**
- `/auth/login` - Login page
- `/auth/register` - Registration page

### 2. Main Layout (Protected Routes)
**Purpose:** For authenticated users after login

**Location:** `src/app/core/layouts/main-layout/`

**Architecture:**
- **Parent Component:** `MainLayoutComponent` - Orchestrates the layout
- **Child Components:**
  - `SidebarComponent` - Navigation sidebar (collapsible)
  - `HeaderComponent` - Top header bar (notifications, user profile)

**Features:**
- Modular component architecture
- Collapsible sidebar navigation
- Top header with notifications and user profile
- Protected by `authGuard`
- Full dashboard experience

**Routes:**
- `/dashboard` - Main dashboard with stats and charts
- `/expenses` - Expense management (TODO)
- `/reports` - Reports and analytics (TODO)
- `/settings` - User settings (TODO)

### Component Communication

**MainLayoutComponent (Parent)**
```typescript
- Manages sidebar state (open/closed)
- Handles logout logic
- Passes data to child components via inputs
- Receives events from child components via outputs
```

**SidebarComponent (Child)**
```typescript
- Receives: isOpen (boolean) - sidebar state
- Emits: toggleSidebar() - when toggle button clicked
- Emits: logout() - when logout button clicked
```

**HeaderComponent (Child)**
```typescript
- Displays notifications and user info
- Independent component (can be enhanced with inputs/outputs as needed)
```

## Authentication Flow

### Login Process:
1. User visits `/auth/login`
2. Enters credentials
3. On success, token is stored in `localStorage`
4. User is redirected to `/dashboard`

### Logout Process:
1. User clicks logout button in sidebar
2. Token is removed from `localStorage`
3. User is redirected to `/auth/login`

### Route Protection:
- All routes under main layout are protected by `authGuard`
- If user is not authenticated, they are redirected to `/auth/login`
- Auth guard checks for `authToken` in `localStorage`

## Project Structure

```
src/app/
├── core/
│   ├── components/                # Reusable layout components
│   │   ├── header/                # Header component (top bar)
│   │   │   ├── header.component.ts
│   │   │   ├── header.component.html
│   │   │   └── header.component.scss
│   │   └── sidebar/               # Sidebar component (navigation)
│   │       ├── sidebar.component.ts
│   │       ├── sidebar.component.html
│   │       └── sidebar.component.scss
│   ├── guards/
│   │   └── auth.guard.ts          # Route protection
│   └── layouts/
│       ├── auth-layout/           # Auth pages layout
│       │   ├── auth-layout.component.ts
│       │   ├── auth-layout.component.html
│       │   └── auth-layout.component.scss
│       └── main-layout/           # Main app layout (parent)
│           ├── main-layout.component.ts
│           ├── main-layout.component.html
│           └── main-layout.component.scss
├── features/
│   ├── auth/
│   │   ├── login/                 # Login page
│   │   └── register/              # Register page
│   └── dashboard/                 # Dashboard page
├── app.routes.ts                  # Route configuration
└── app.ts                         # Root component
```

## How to Add New Pages

### Add Auth Page (e.g., Forgot Password):
1. Create component in `src/app/features/auth/forgot-password/`
2. Add route in `app.routes.ts` under `auth` children:
```typescript
{
  path: 'forgot-password',
  loadComponent: () => import('./features/auth/forgot-password/forgot-password.component')
    .then(m => m.ForgotPasswordComponent)
}
```

### Add Protected Page (e.g., Profile):
1. Create component in `src/app/features/profile/`
2. Add route in `app.routes.ts` under main layout children:
```typescript
{
  path: 'profile',
  loadComponent: () => import('./features/profile/profile.component')
    .then(m => m.ProfileComponent)
}
```
3. Add navigation link in `main-layout.component.html`

## TODO: Future Enhancements

- [ ] Implement actual authentication service with API
- [ ] Add JWT token handling
- [ ] Create expenses management page
- [ ] Create reports page
- [ ] Create settings page
- [ ] Add role-based access control
- [ ] Implement refresh token mechanism
- [ ] Add loading states and error handling
