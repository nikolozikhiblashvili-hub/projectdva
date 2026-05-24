import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

const DEFAULT_AVATAR_URL = 'https://i.pravatar.cc/300';
const PHONE_INPUT_PATTERN = /^[+\d\s\-()]{8,20}$/;
const PHONE_API_PATTERN = /^\+\d{8,15}$/;

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="auth-container">
      <h2>რეგისტრაცია</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>სახელი</label>
          <input type="text" formControlName="firstName" placeholder="სახელი" />
        </div>

        <div class="form-group">
          <label>გვარი</label>
          <input type="text" formControlName="lastName" placeholder="გვარი" />
        </div>

        <div class="form-group">
          <label>ასაკი</label>
          <input type="number" formControlName="age" placeholder="ასაკი" />
        </div>

        <div class="form-group">
          <label>ელ-ფოსტა</label>
          <input type="email" formControlName="email" placeholder="ელ-ფოსტა" autocomplete="email" />
        </div>

        <div class="form-group">
          <label>პაროლი</label>
          <input type="password" formControlName="password" placeholder="პაროლი" autocomplete="new-password" />
        </div>

        <div class="form-group">
          <label>მისამართი</label>
          <input type="text" formControlName="address" placeholder="მისამართი" />
        </div>

        <div class="form-group">
          <label>ტელეფონი</label>
          <input type="tel" formControlName="phone" placeholder="+995 555 12 34 56" />
          <small class="hint">ნომერი შეიყვანე საერთაშორისო ფორმატით. ქართული 9-ნიშნა მობილურისთვის +995 ავტომატურად დაემატება.</small>
        </div>

        <div class="form-group">
          <label>საფოსტო კოდი</label>
          <input type="text" formControlName="zipcode" placeholder="საფოსტო კოდი" />
        </div>

        <div class="form-group">
          <label>ავატარის URL (სურვილისამებრ)</label>
          <input type="url" formControlName="avatar" placeholder="https://..." />
          <small class="hint">თუ ცარიელს დატოვებ, დეფოლტური avatar გამოიყენება.</small>
        </div>

        <div class="form-group">
          <label>სქესი</label>
          <select formControlName="gender">
            <option value="MALE">კაცი</option>
            <option value="FEMALE">ქალი</option>
          </select>
        </div>

        <button type="submit" [disabled]="loading">
          {{ loading ? 'იტვირთება...' : 'რეგისტრაცია' }}
        </button>

        <p *ngIf="error" class="error">{{ error }}</p>
        <p *ngIf="success" class="success">{{ success }}</p>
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

    .hint {
      margin-top: 4px;
      color: #666;
      font-size: 12px;
      line-height: 1.4;
    }

    input, select {
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 14px;
    }

    button {
      width: 100%;
      padding: 10px;
      background-color: #4CAF50;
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
      font-weight: bold;
    }
  `
})
export class SignUpComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form: FormGroup;
  loading = false;
  error = '';
  success = '';

  constructor() {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(18)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      address: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern(PHONE_INPUT_PATTERN)]],
      zipcode: ['', Validators.required],
      avatar: ['', Validators.pattern(/^https?:\/\/.+/i)],
      gender: ['MALE', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'გთხოვ, შეამოწმე შევსებული ველები.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    const rawValue = this.form.getRawValue();
    const normalizedPhone = this.normalizePhone(rawValue.phone);

    if (!PHONE_API_PATTERN.test(normalizedPhone)) {
      this.loading = false;
      this.error = 'ტელეფონი მიუთითე საერთაშორისო ფორმატით, მაგალითად +995555123456.';
      return;
    }

    const formData = {
      firstName: rawValue.firstName?.trim(),
      lastName: rawValue.lastName?.trim(),
      age: parseInt(rawValue.age, 10),
      email: rawValue.email?.trim(),
      password: rawValue.password,
      address: rawValue.address?.trim(),
      phone: normalizedPhone,
      zipcode: rawValue.zipcode?.trim(),
      avatar: rawValue.avatar?.trim() || DEFAULT_AVATAR_URL,
      gender: rawValue.gender
    };

    this.authService.signUp(formData).subscribe({
      next: (response) => {
        this.loading = false;

        const token = response.token || response.access_token;
        const user = response.user || (token ? this.authService.getUserFromToken(token) : null);

        if (token) {
          this.authService.setAuth(token, user, response.refresh_token);
          this.router.navigate(['/home']);
          return;
        }

        sessionStorage.setItem('pendingVerificationEmail', formData.email);
        this.success = 'რეგისტრაცია წარმატებულია. გადამისამართდები ვერიფიკაციის გვერდზე...';

        setTimeout(() => {
          this.router.navigate(['/verify-email']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;

        let errorMsg = 'რეგისტრაციის შეცდომა';
        if (err.error) {
          if (typeof err.error === 'string') {
            errorMsg = err.error;
          } else if (err.error.errorKeys && Array.isArray(err.error.errorKeys)) {
            errorMsg = this.mapErrorKeys(err.error.errorKeys);
          } else if (err.error.error) {
            errorMsg = err.error.error;
          } else if (err.error.message) {
            errorMsg = err.error.message;
          }
        } else if (err.message) {
          errorMsg = err.message;
        }

        this.error = errorMsg;
      }
    });
  }

  private normalizePhone(phone: string): string {
    const cleanedPhone = (phone || '').replace(/[\s\-()]/g, '').trim();

    if (/^00\d+$/.test(cleanedPhone)) {
      return `+${cleanedPhone.slice(2)}`;
    }

    if (/^5\d{8}$/.test(cleanedPhone)) {
      return `+995${cleanedPhone}`;
    }

    return cleanedPhone;
  }

  private mapErrorKeys(errorKeys: string[]): string {
    const knownMessages: Record<string, string> = {
      'errors.invalid_phone_number': 'ტელეფონი მიუთითე საერთაშორისო ფორმატით, მაგალითად +995555123456.',
      'errors.invalid_avatar': 'ავატარის ველში მიუთითე სწორი https:// ბმული ან დატოვე ცარიელი.',
      'errors.email_already_exists': 'ეს ელ-ფოსტა უკვე რეგისტრირებულია.',
      'errors.invalid_email': 'ელ-ფოსტის ფორმატი არასწორია.'
    };

    const translatedMessages = errorKeys
      .map((key) => knownMessages[key])
      .filter((message): message is string => !!message);

    if (translatedMessages.length > 0) {
      return translatedMessages.join(' ');
    }

    return `შეცდომა: ${errorKeys.join(', ')}`;
  }
}
