import { Routes } from '@angular/router';
import { HotelsComponent } from './pages/hotels/hotels';
import { RoomsComponent } from './pages/rooms/rooms';
import { BookedRooms } from './pages/booked-rooms/booked-rooms';

export const routes: Routes = [
  {
    path: '',
    component: HotelsComponent
  },
  {
    path: 'hotels',
    component: HotelsComponent
  },
  {
    path: 'rooms/:id',
    component: RoomsComponent
  },
  {
    path: 'booked-rooms',
    component: BookedRooms
  }
];
