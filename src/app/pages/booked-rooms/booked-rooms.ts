import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Booking } from '../../core/services/models/booking.model';
import { Hotelservice } from '../../core/services/hotel.servise';

@Component({
  selector: 'app-booked-rooms',
  imports: [CommonModule, FormsModule],
  templateUrl: './booked-rooms.html',
  styleUrl: './booked-rooms.css',
})
export class BookedRooms implements OnInit {
  private readonly localBookingsKey = 'localBookings';
  private readonly customerPhoneKey = 'customerPhone';
  private readonly cancelledBookingsKey = 'cancelledBookings';

  bookings: Booking[] = [];
  customerPhone = '';
  loading = false;
  error = '';

  constructor(private hotelService: Hotelservice) {}

  ngOnInit(): void {
    this.customerPhone = localStorage.getItem(this.customerPhoneKey) || '';
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = '';
    this.rememberCustomerPhone();
    this.bookings = this.filterMyBookings(this.getLocalBookings());
    this.loading = this.bookings.length === 0;

    if (!this.customerPhone.trim()) {
      this.loading = false;
      return;
    }

    this.hotelService.getBookings().subscribe({
    next: bookings => {

      const localBookings = this.getLocalBookings();
      const cancelledBookingKeys = this.getCancelledBookingKeys();

      this.bookings = [...bookings, ...localBookings]
        .filter(booking => !cancelledBookingKeys.includes(this.getBookingIdentity(booking)))
        .filter(booking => this.isMyBooking(booking))
        .filter((booking, index, self) =>
          index === self.findIndex(b => this.getBookingIdentity(b) === this.getBookingIdentity(booking))
        )
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 50);

      this.loading = false;
    },

    error: () => {

      this.bookings = this.filterMyBookings(this.getLocalBookings());

      this.error = 'Server bookings could not be loaded.';
      this.loading = false;
    }
  });

  }

  cancelBooking(booking: Booking): void {
    const id = Number(booking.id);
    const previousBookings = this.bookings;
    const matchingServerBookings = this.findMatchingServerBookings(booking);
    const idsToCancel = [
      ...new Set([
        ...(!this.isLocalBooking(id) ? [id] : []),
        ...matchingServerBookings.map(item => Number(item.id))
      ].filter(item => Number.isInteger(item) && item > 0 && !this.isLocalBooking(item)))
    ];

    this.error = '';
    this.bookings = this.bookings.filter(item => this.getBookingIdentity(item) !== this.getBookingIdentity(booking));
    this.removeLocalBooking(booking);
    this.rememberCancelledBooking(booking);

    if (idsToCancel.length === 0) {
      return;
    }

    forkJoin(idsToCancel.map(item => this.hotelService.cancelBooking(item).pipe(catchError(() => of(null)))))
      .subscribe({
      next: () => {},
      error: () => {
        this.bookings = previousBookings;
        this.error = 'Booking could not be cancelled.';
      }
    });
  }

  onPhoneChange(): void {
    this.loadBookings();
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
      .filter(item => this.getBookingIdentity(item) !== this.getBookingIdentity(booking));

    localStorage.setItem(this.localBookingsKey, JSON.stringify(bookings));
  }

  private getBookingIdentity(booking: Booking): string {
    return [
      booking.roomID || booking.roomId,
      booking.checkInDate,
      booking.checkOutDate,
      booking.customerName,
      this.normalizePhone(booking.customerPhone)
    ].join('|');
  }

  private isLocalBooking(id: number): boolean {
    return id > 1000000000000;
  }

  private filterMyBookings(bookings: Booking[]): Booking[] {
    const cancelledBookingKeys = this.getCancelledBookingKeys();

    return bookings
      .filter(booking => !cancelledBookingKeys.includes(this.getBookingIdentity(booking)))
      .filter(booking => this.isMyBooking(booking));
  }

  private isMyBooking(booking: Booking): boolean {
    const phone = this.normalizePhone(this.customerPhone);

    return phone.length > 0 && this.normalizePhone(booking.customerPhone) === phone;
  }

  private findMatchingServerBookings(booking: Booking): Booking[] {
    const bookingIdentity = this.getBookingIdentity(booking);

    return this.bookings.filter(item =>
      !this.isLocalBooking(Number(item.id)) &&
      this.getBookingIdentity(item) === bookingIdentity
    );
  }

  private rememberCustomerPhone(): void {
    const phone = this.customerPhone.trim();

    if (phone) {
      localStorage.setItem(this.customerPhoneKey, phone);
    }
  }

  private rememberCancelledBooking(booking: Booking): void {
    const cancelledBookings = [
      this.getBookingIdentity(booking),
      ...this.getCancelledBookingKeys()
    ].filter((item, index, self) => item && self.indexOf(item) === index);

    localStorage.setItem(this.cancelledBookingsKey, JSON.stringify(cancelledBookings.slice(0, 100)));
  }

  private getCancelledBookingKeys(): string[] {
    try {
      const bookings = JSON.parse(localStorage.getItem(this.cancelledBookingsKey) || '[]');
      return Array.isArray(bookings) ? bookings : [];
    } catch {
      return [];
    }
  }

  private normalizePhone(phone: string | null): string {
    return (phone || '').replace(/\D/g, '');
  }
}
