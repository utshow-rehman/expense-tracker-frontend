import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  
  // TODO: Replace with actual authentication check
  // For now, check if token exists in localStorage
  const isAuthenticated = !!localStorage.getItem('authToken');
  
  if (!isAuthenticated) {
    router.navigate(['/auth/login']);
    return false;
  }
  
  return true;
};
