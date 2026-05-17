import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Booking } from '../../core/services/models/booking.model';
import { Hotelservice } from '../../core/services/hotel.servise';

@Component({
  selector: 'app-booked-rooms',
  imports: [CommonModule],
  templateUrl: './booked-rooms.html',
  styleUrl: './booked-rooms.css',
})
export class BookedRooms implements OnInit {
  private readonly localBookingsKey = 'localBookings';

  bookings: Booking[] = [];
  loading = false;
  error = '';

  constructor(private hotelService: Hotelservice) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = '';
    this.bookings = this.getLocalBookings();
    this.loading = this.bookings.length === 0;

    this.hotelService.getBookings().subscribe({
    next: bookings => {

      const localBookings = this.getLocalBookings();

      this.bookings = [...localBookings, ...bookings]
        .filter((booking, index, self) =>
          index === self.findIndex(b => this.getBookingKey(b) === this.getBookingKey(booking))
        )
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 50);

      this.loading = false;
    },

    error: () => {

      this.bookings = this.getLocalBookings();

      this.error = 'Server bookings could not be loaded.';
      this.loading = false;
    }
  });

  }

  cancelBooking(booking: Booking): void {
    const id = Number(booking.id);
    const previousBookings = this.bookings;

    this.error = '';
    this.bookings = this.bookings.filter(item => this.getBookingKey(item) !== this.getBookingKey(booking));
    this.removeLocalBooking(booking);

    if (this.isLocalBooking(id)) {
      return;
    }

    this.hotelService.cancelBooking(id).subscribe({
      next: () => {},
      error: () => {
        this.bookings = previousBookings;
        this.error = 'Booking could not be cancelled.';
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  private getLocalBookings(): Booking[] {
    try {
      const bookings = JSON.parse(localStorage.getItem(this.localBookingsKey) || '[]');
      return Array.isArray(bookings) ? bookings : [];
    } catch {
      return [];
    }
  }

  private removeLocalBooking(booking: Booking): void {
    const bookings = this.getLocalBookings()
      .filter(item => this.getBookingKey(item) !== this.getBookingKey(booking));

    localStorage.setItem(this.localBookingsKey, JSON.stringify(bookings));
  }

  private getBookingKey(booking: Booking): string {
    return [
      booking.id,
      booking.roomID || booking.roomId,
      booking.checkInDate,
      booking.checkOutDate,
      booking.customerName,
      booking.customerPhone
    ].join('|');
  }

  private isLocalBooking(id: number): boolean {
    return id > 1000000000000;
  }
}
