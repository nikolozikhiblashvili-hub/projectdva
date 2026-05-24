import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <h2>ავტორიზაცია</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>ელ-ფოსტა</label>
          <input type="email" formControlName="email" placeholder="ელ-ფოსტა" autocomplete="email" />
        </div>

        <div class="form-group">
          <label>პაროლი</label>
          <input type="password" formControlName="password" placeholder="პაროლი" autocomplete="current-password" />
        </div>

        <button type="submit" [disabled]="!form.valid || loading">
          {{ loading ? 'იტვირთება...' : 'ავტორიზაცია' }}
        </button>

        <p *ngIf="error" class="error">{{ error }}</p>

        <p class="signup-link">
          არ გაქვს ანგარიში? <a routerLink="/sign-up">რეგისტრაცია</a>
        </p>
      </form>
    </div>
  `,
  styles: `
    .auth-container {
      max-width: 400px;
      margin: 50px auto;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }

    h2 {
      text-align: center;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 15px;
      display: flex;
      flex-direction: column;
    }

    label {
      margin-bottom: 5px;
      font-weight: bold;
    }

    input {
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 14px;
    }

    button {
      width: 100%;
      padding: 10px;
      background-color: #2196F3;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      margin-top: 10px;
    }

    button:hover:not(:disabled) {
      background-color: #0b7dda;
    }

    button:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }

    .error {
      color: red;
      margin-top: 10px;
      text-align: center;
    }

    .signup-link {
      text-align: center;
      margin-top: 15px;
    }

    .signup-link a {
      color: #2196F3;
      text-decoration: none;
    }

    .signup-link a:hover {
      text-decoration: underline;
    }
  `
})
export class SignInComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form: FormGroup;
  loading = false;
  error = '';

  constructor() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.signIn(this.form.value).subscribe({
      next: (response) => {
        this.loading = false;

        const token = response.token || response.access_token;
        const user = response.user || (token ? this.authService.getUserFromToken(token) : null);

        if (!token) {
          this.error = 'ავტორიზაციის პასუხში ტოკენი არ დაბრუნდა.';
          return;
        }

        this.authService.setAuth(token, user, response.refresh_token);
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;

        let errorMsg = 'ავტორიზაციის შეცდომა';
        if (err.error) {
          if (typeof err.error === 'string') {
            errorMsg = err.error;
          } else if (err.error.error) {
            errorMsg = err.error.error;
          } else if (err.error.message) {
            errorMsg = err.error.message;
          } else if (err.error.errorKeys && Array.isArray(err.error.errorKeys)) {
            errorMsg = `შეცდომა: ${err.error.errorKeys.join(', ')}`;
          }
        } else if (err.message) {
          errorMsg = err.message;
        }

        this.error = errorMsg;
      }
    });
  }
}
