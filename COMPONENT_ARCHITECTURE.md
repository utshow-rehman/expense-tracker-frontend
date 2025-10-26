# Component Architecture

## Component Hierarchy

```
App Component (Root)
│
├── Router Outlet
    │
    ├── Auth Layout (Unauthenticated)
    │   │
    │   └── Router Outlet
    │       ├── Login Component
    │       └── Register Component
    │
    └── Main Layout (Authenticated) ⭐ PARENT
        │
        ├── Sidebar Component ⭐ CHILD
        │   ├── Logo/Brand
        │   ├── Navigation Links
        │   │   ├── Dashboard
        │   │   ├── Expenses
        │   │   ├── Reports
        │   │   └── Settings
        │   └── Logout Button
        │
        ├── Header Component ⭐ CHILD
        │   ├── Page Title
        │   ├── Notifications
        │   └── User Avatar
        │
        └── Router Outlet (Main Content)
            ├── Dashboard Component
            ├── Expenses Component
            ├── Reports Component
            └── Settings Component
```

## Component Communication Flow

### Main Layout → Sidebar (Parent to Child)

```typescript
// MainLayoutComponent passes state to SidebarComponent
<app-sidebar
  [isOpen]="isSidebarOpen()"    // ⬇️ Input: Pass sidebar state
  (toggleSidebar)="toggleSidebar()"  // ⬆️ Output: Receive toggle event
  (logout)="logout()"            // ⬆️ Output: Receive logout event
/>
```

### Sidebar → Main Layout (Child to Parent)

```typescript
// SidebarComponent emits events to MainLayoutComponent
export class SidebarComponent {
  isOpen = input<boolean>(true);           // Receives state from parent
  toggleSidebar = output<void>();          // Emits toggle event to parent
  logout = output<void>();                 // Emits logout event to parent

  onToggleSidebar() {
    this.toggleSidebar.emit();  // Notify parent to toggle
  }

  onLogout() {
    this.logout.emit();         // Notify parent to logout
  }
}
```

### Main Layout (Parent Logic)

```typescript
export class MainLayoutComponent {
  isSidebarOpen = signal(true);  // State management

  toggleSidebar() {
    this.isSidebarOpen.update(value => !value);  // Update state
  }

  logout() {
    localStorage.removeItem('authToken');  // Clear auth
    this.router.navigate(['/auth/login']); // Redirect
  }
}
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────┐
│         MainLayoutComponent (Parent)                │
│  ┌───────────────────────────────────────────────┐  │
│  │  State: isSidebarOpen = signal(true)          │  │
│  │  Methods: toggleSidebar(), logout()           │  │
│  └───────────────────────────────────────────────┘  │
│                                                      │
│  ┌─────────────────┐        ┌──────────────────┐   │
│  │  Sidebar        │        │  Header          │   │
│  │  Component      │        │  Component       │   │
│  │                 │        │                  │   │
│  │  [isOpen]       │        │  (independent)   │   │
│  │    ⬇️           │        │                  │   │
│  │  (toggleSidebar)│        └──────────────────┘   │
│  │    ⬆️           │                                │
│  │  (logout)       │                                │
│  │    ⬆️           │                                │
│  └─────────────────┘                                │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  Router Outlet (Page Content)                │   │
│  │  - Dashboard, Expenses, Reports, Settings    │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## Benefits of This Architecture

### ✅ Separation of Concerns
- **Sidebar:** Handles navigation only
- **Header:** Handles top bar UI only
- **Main Layout:** Orchestrates both components

### ✅ Reusability
- Sidebar and Header can be used in other layouts if needed
- Easy to test components independently

### ✅ Maintainability
- Each component has a single responsibility
- Changes to sidebar don't affect header and vice versa
- Easy to locate and fix bugs

### ✅ Scalability
- Easy to add new features to each component
- Can add more child components to main layout
- Simple to extend with new functionality

## File Structure

```
src/app/core/
├── components/              ← Reusable UI components
│   ├── header/
│   │   ├── header.component.ts
│   │   ├── header.component.html
│   │   └── header.component.scss
│   └── sidebar/
│       ├── sidebar.component.ts
│       ├── sidebar.component.html
│       └── sidebar.component.scss
└── layouts/                 ← Layout containers
    └── main-layout/
        ├── main-layout.component.ts      ← Parent (uses Sidebar + Header)
        ├── main-layout.component.html
        └── main-layout.component.scss
```

## How to Extend

### Add New Feature to Sidebar
Edit: `src/app/core/components/sidebar/sidebar.component.html`

```html
<a routerLink="/new-page" routerLinkActive="bg-indigo-50 text-indigo-600">
  <svg>...</svg>
  <span>New Page</span>
</a>
```

### Add New Feature to Header
Edit: `src/app/core/components/header/header.component.html`

```html
<button>New Header Feature</button>
```

### Add New Child Component to Main Layout
Edit: `src/app/core/layouts/main-layout/main-layout.component.html`

```html
<app-sidebar ... />
<app-header />
<app-new-component />  ← Add here
<router-outlet />
```

## Modern Angular Features Used

- ✅ **Signals** - Reactive state management (`signal()`)
- ✅ **Input/Output Functions** - Modern component communication (`input()`, `output()`)
- ✅ **Standalone Components** - No NgModule needed
- ✅ **Control Flow** - New `@if`, `@for` syntax
- ✅ **Lazy Loading** - Components loaded on demand
