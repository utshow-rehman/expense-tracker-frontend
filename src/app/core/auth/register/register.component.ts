import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent {
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  onSubmit(): void {
    // TODO: Implement actual registration
    console.log('Register attempt:', {
      name: this.name,
      email: this.email,
      password: this.password
    });

    // Simulate successful registration
    localStorage.setItem('authToken', 'dummy-token');
    this.router.navigate(['/dashboard']);
  }
}
