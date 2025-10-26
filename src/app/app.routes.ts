import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadComponent: () => import('./core/layouts/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      }
    ]
  },
  {
    path: 'app',
    loadComponent: () => import('./core/layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'expenses',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) // TODO: Create expenses component
      },
      {
        path: 'categories',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) // TODO: Create reports component
      },
      {
        path: 'subcategories',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) // TODO: Create settings component
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
