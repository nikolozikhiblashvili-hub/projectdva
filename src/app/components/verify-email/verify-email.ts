import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="auth-container">
      <h2>ემეილის ვერიფიკაცია</h2>
      <p class="info">
        ვერიფიკაციის ბმული გამოგზავნილია თქვენი ემეილზე. გთხოვთ გადით ბმულს ან დააკლიკეთ ქვემოთ:
      </p>

      <form [formGroup]="form" (ngSubmit)="onVerify()">
        <div class="form-group">
          <label>ელ-ფოსტა</label>
          <input
            type="email"
            formControlName="email"
            placeholder="ელ-ფოსტა"
            [attr.readonly]="true"
          />
        </div>

        <button type="submit" [disabled]="!form.valid || loading">
          {{ loading ? 'იტვირთება...' : 'ემეილი ვერიფიცირებულია' }}
        </button>

        <p *ngIf="error" class="error">{{ error }}</p>
        <p *ngIf="success" class="success">{{ success }}</p>
      </form>

      <div class="divider"></div>

      <div class="resend-section">
        <p>ვერიფიკაციის ელ-ფოსტა არ მოგიღია?</p>
        <button (click)="resendEmail()" [disabled]="resendLoading" class="btn-link">
          {{ resendLoading ? 'იგზავნება...' : 'კიდევ გამოწერე' }}
        </button>
      </div>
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
      margin-bottom: 10px;
    }

    .info {
      text-align: center;
      color: #666;
      margin-bottom: 20px;
      font-size: 14px;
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
      background-color: #f5f5f5;
    }

    button {
      width: 100%;
      padding: 10px;
      background-color: #4caf50;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }

    button:hover:not(:disabled) {
      background-color: #45a049;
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

    .success {
      color: green;
      margin-top: 10px;
      text-align: center;
    }

    .divider {
      border-top: 1px solid #ddd;
      margin: 20px 0;
    }

    .resend-section {
      text-align: center;
    }

    .resend-section p {
      margin-bottom: 10px;
      font-size: 14px;
      color: #666;
    }

    .btn-link {
      background: none;
      border: none;
      color: #2196f3;
      cursor: pointer;
      text-decoration: underline;
      font-size: 14px;
      width: auto;
      padding: 0;
    }

    .btn-link:hover {
      color: #0b7dda;
    }
  `,
})
export class VerifyEmailComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form: FormGroup;
  loading = false;
  resendLoading = false;
  error = '';
  success = '';

  constructor() {
    const storedEmail = sessionStorage.getItem('pendingVerificationEmail');
    this.form = this.fb.group({
      email: [{ value: storedEmail || '', disabled: true }, Validators.required],
    });
  }

  onVerify(): void {
    this.loading = true;
    this.error = '';
    this.success = '';

    const email = this.form.get('email')?.value;

    this.authService.verifyEmail(email).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = 'ემეილი წარმატებით ვერიფიცირდა! რიდირექტი ავტორიზაციის გვერდზე...';
        sessionStorage.removeItem('pendingVerificationEmail');
        setTimeout(() => {
          this.router.navigate(['/sign-in']);
        }, 2000);
      },
      error: (err) => {
        this.loading = false;
        const errorMsg = err.error?.error || err.error?.message || 'ვერიფიკაციის შეცდომა';
        this.error = errorMsg;
      },
    });
  }

  resendEmail(): void {
    this.resendLoading = true;
    this.error = '';
    this.success = '';

    const email = this.form.get('email')?.value;

    this.authService.verifyEmail(email).subscribe({
      next: (response) => {
        this.resendLoading = false;
        this.success = 'ვერიფიკაციის ელ-ფოსტა ხელახლა გამოგზავნილია';
      },
      error: (err) => {
        this.resendLoading = false;
        const errorMsg = err.error?.error || err.error?.message || 'გამოგზავნის შეცდომა';
        this.error = errorMsg;
      },
    });
  }
}
