import { Routes } from '@angular/router';
import { HotelsComponent } from './pages/hotels/hotels';
import { RoomsComponent } from './pages/rooms/rooms';
import { BookedRooms } from './pages/booked-rooms/booked-rooms';
import { SignInComponent } from './components/sign-in/sign-in';
import { SignUpComponent } from './components/sign-up/sign-up';
import { VerifyEmailComponent } from './components/verify-email/verify-email';
import { Home } from './pages/home/home';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'sign-in', component: SignInComponent, canActivate: [guestGuard] },
  { path: 'sign-up', component: SignUpComponent, canActivate: [guestGuard] },
  { path: 'verify-email', component: VerifyEmailComponent, canActivate: [guestGuard] },
  { path: '', redirectTo: '/sign-in', pathMatch: 'full' },
  {
    path: 'home',
    component: Home,
    canActivate: [authGuard],
  },
  {
    path: 'hotels',
    component: HotelsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'rooms/:id',
    component: RoomsComponent,
    canActivate: [authGuard],
  },
  {
    path: 'booked-rooms',
    component: BookedRooms,
    canActivate: [authGuard],
  },
];
