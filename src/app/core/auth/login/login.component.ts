import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  private router = inject(Router);

  email = '';
  password = '';

  onSubmit(): void {
    // TODO: Implement actual authentication
    console.log('Login attempt:', { email: this.email, password: this.password });

    // Simulate successful login
    localStorage.setItem('authToken', 'dummy-token');
    this.router.navigate(['/app/dashboard']);
  }
}
