import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Booking, BookingRequest } from './models/booking.model';

type BookingResponse = Booking[] | { value?: Booking[]; Value?: Booking[] };

@Injectable({
  providedIn: 'root',
})
export class Hotelservice {
  private api = environment.api;

  constructor(private http: HttpClient) {}

  getHotels() {
    return this.http.get<any[]>(`${this.api}/Hotels/GetAll`);
  }
  
  getHotelRooms(id: number) {
    return this.http.get<any>(`${this.api}/Hotels/GetHotel/${id}`);
  }

  getBookings() {
    return this.http
      .get(`${this.api}/Booking`, { responseType: 'text' })
      .pipe(map(res => this.parseBookings(res)));
  }

  createBooking(data: BookingRequest) {
    return this.http.post(`${this.api}/Booking`, data, {
      headers: {
        'Content-Type': 'application/json'
      },
      responseType: 'text'
    });
  }


  cancelBooking(id: number) {
    return this.http.delete(`${this.api}/Booking/${id}`, { responseType: 'text' });
  }

  private parseBookings(response: string): Booking[] {
    const parsed = JSON.parse(response) as BookingResponse;

    if (Array.isArray(parsed)) {
      return parsed;
    }

    return parsed.value ?? parsed.Value ?? [];
  }
}
