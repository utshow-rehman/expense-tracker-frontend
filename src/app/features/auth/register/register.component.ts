import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  
  constructor(private router: Router) {}
  
  onSubmit() {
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
