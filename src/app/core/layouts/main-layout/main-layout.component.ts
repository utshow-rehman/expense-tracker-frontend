import { ChangeDetectionStrategy, Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="min-h-screen bg-gray-50">
  <!-- Backdrop for mobile -->
  @if (isSidebarOpen() && isMobile()) {
    <div 
      class="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
      role="button"
      tabindex="0"
      (click)="closeSidebar()"
      (keyup.enter)="closeSidebar()"
      (keyup.space)="closeSidebar()"
    ></div>
  }

  <!-- Sidebar Component -->
  <app-sidebar
    [isMobile]="isMobile()"
    [isOpen]="isSidebarOpen()"
    (logout)="logout()"
    (toggleSidebar)="toggleSidebar()"
  />

  <!-- Main Content Area -->
  <main
    class="transition-all duration-300 min-h-screen"
    [class.lg:ml-20]="!isSidebarOpen() && !isMobile()"
    [class.lg:ml-64]="isSidebarOpen() && !isMobile()"
  >
    <!-- Header Component -->
    <app-header 
      (toggleSidebar)="toggleSidebar()"
    />

    <!-- Page Content -->
    <div class="p-4 sm:p-6 lg:p-8">
      <router-outlet />
    </div>
  </main>
</div>

  `,
})
export class MainLayoutComponent implements OnInit {
  private router = inject(Router);

  readonly isSidebarOpen = signal(true);
  readonly isMobile = signal(false);
  private previousMobileState = false;

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    const mobile = window.innerWidth < 1024; // lg breakpoint
    const wasMobile = this.previousMobileState;
    this.isMobile.set(mobile);
    this.previousMobileState = mobile;
    
    // Only auto-adjust sidebar when switching between mobile/desktop
    if (mobile !== wasMobile) {
      if (mobile) {
        // Switched to mobile - close sidebar
        this.isSidebarOpen.set(false);
      } else {
        // Switched to desktop - open sidebar
        this.isSidebarOpen.set(true);
      }
    }
  }

  toggleSidebar(): void {
    this.isSidebarOpen.update(value => !value);
  }

  closeSidebar(): void {
    if (this.isMobile()) {
      this.isSidebarOpen.set(false);
    }
  }

  logout(): void {
    // Clear authentication token
    localStorage.removeItem('authToken');
    // Redirect to login page
    this.router.navigate(['/auth/login']);
  }
}
