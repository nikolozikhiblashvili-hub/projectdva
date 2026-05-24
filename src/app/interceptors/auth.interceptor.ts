import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    const isPublicAuthRequest =
      req.url.includes('/auth/sign_in') ||
      req.url.includes('/auth/sign_up') ||
      req.url.includes('/auth/verify_email');

    if (token && !isPublicAuthRequest) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    console.log('HTTP Request:', {
      url: req.url,
      method: req.method,
      headers: req.headers,
      body: req.body,
    });

    return next.handle(req).pipe(
      tap({
        next: (event: HttpEvent<any>) => {
          if (event instanceof HttpResponse) {
            console.log('HTTP Response:', {
              url: event.url,
              status: event.status,
              statusText: event.statusText,
              body: event.body,
            });
          }
        },
        error: (error: HttpErrorResponse) => {
          console.error('HTTP Error:', {
            url: error.url,
            status: error.status,
            statusText: error.statusText,
            error: error.error,
          });
        },
      }),
    );
  }
}
