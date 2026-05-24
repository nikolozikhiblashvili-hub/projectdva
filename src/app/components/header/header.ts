import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="header">
      <div class="container">
        <div class="logo">
          <h1>Shop</h1>
        </div>
        <nav class="nav">
          <div *ngIf="!(isLoggedIn$ | async); else userMenu" class="auth-buttons">
            <a routerLink="/sign-in" class="btn btn-primary">ავტორიზაცია</a>
            <a routerLink="/sign-up" class="btn btn-secondary">რეგისტრაცია</a>
          </div>
          <ng-template #userMenu>
            <div class="user-menu">
              <span class="user-email">{{ (currentUser$ | async)?.email }}</span>
              <button (click)="logout()" class="btn btn-danger">გამოსვლა</button>
            </div>
          </ng-template>
        </nav>
      </div>
    </header>
  `,
  styles: `
    .header {
      background-color: #2196f3;
      color: white;
      padding: 1rem 0;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .nav {
      display: flex;
      align-items: center;
    }

    .auth-buttons {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .user-menu {
      display: flex;
      gap: 15px;
      align-items: center;
    }

    .user-email {
      font-size: 0.9rem;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-primary {
      background-color: white;
      color: #2196f3;
    }

    .btn-primary:hover {
      background-color: #f0f0f0;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .btn-secondary {
      background-color: #4caf50;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #45a049;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .btn-danger {
      background-color: #f44336;
      color: white;
    }

    .btn-danger:hover {
      background-color: #da190b;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    @media (max-width: 768px) {
      .container {
        flex-direction: column;
        gap: 10px;
      }

      .auth-buttons {
        width: 100%;
        justify-content: center;
      }

      .user-menu {
        width: 100%;
        justify-content: center;
      }
    }
  `,
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn$ = this.authService.currentUser$.pipe(map((user) => !!user));
  currentUser$ = this.authService.currentUser$;

  logout(): void {
    this.authService.signOut().subscribe({
      next: () => {
        this.router.navigate(['/sign-in']);
      },
    });
  }
}
