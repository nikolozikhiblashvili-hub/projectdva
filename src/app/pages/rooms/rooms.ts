import { Component, OnInit } from '@angular/core';
import { Room } from '../../core/services/models/room.model';

import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Hotelservice } from '../../core/services/hotel.servise';
import { ActivatedRoute } from '@angular/router';
import { BookingRequest } from '../../core/services/models/booking.model';

@Component({
  selector: 'app-rooms',
  templateUrl: './rooms.html',
  styleUrl: './rooms.css',
  imports: [FormsModule, CommonModule,ReactiveFormsModule],
})
export class RoomsComponent implements OnInit {
     constructor(
    private route: ActivatedRoute,
    private hotelService: Hotelservice,
    private fb: FormBuilder
  ) {}
rooms: Room[] = [];
  filteredRooms: Room[] = [];

  selectedRoom: Room | null = null;
  filterForm!: FormGroup;
bookingForm!: FormGroup;
  bookingError = '';
  bookingLoading = false;

  private readonly brokenImageNames = new Set([
    '78e5bc5d.jpg',
    'b6bb61fc.jpg',
    'cbb31f78.jpg',
    '1f20a362.jpg',
  ]);




  ngOnInit(): void {
      this.filterForm = this.fb.group({
    type: [''],
    minPrice: [''],
    maxPrice: ['']
  });

  this.bookingForm = this.fb.group({
    customerName: ['', Validators.required],
    customerPhone: ['', Validators.required],
    checkInDate: ['', Validators.required],
    checkOutDate: ['', Validators.required]
  });

    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.hotelService.getHotelRooms(id).subscribe(res => {
      this.rooms = res.rooms;
      this.filteredRooms = res.rooms;
    });
  }
   filterRooms() {

    const values = this.filterForm.value;

    this.filteredRooms = this.rooms.filter(room => {

      const typeMatch =
        !values.type ||
        room.roomTypeId === +values.type;

      const minMatch =
        !values.minPrice ||
        room.pricePerNight >= +values.minPrice;

      const maxMatch =
        !values.maxPrice ||
        room.pricePerNight <= +values.maxPrice;

      return typeMatch && minMatch && maxMatch;
    });
  }
   openBooking(room: Room) {
    this.selectedRoom = room;
    this.bookingError = '';
  }

  calculateTotalPrice(price: number) {

    const checkIn = new Date(this.bookingForm.value.checkInDate!);
    const checkOut = new Date(this.bookingForm.value.checkOutDate!);

    const diff =
      checkOut.getTime() - checkIn.getTime();

    const days = diff / (1000 * 60 * 60 * 24);

    return Math.max(days, 0) * price;
  }
   bookRoom() {

    this.bookingError = '';

    if (this.bookingLoading) {
      return;
    }

    if(this.bookingForm.invalid || !this.selectedRoom) {
      this.bookingForm.markAllAsTouched();
      this.bookingError = 'Please fill all booking fields.';
      return;
    }

    const checkInDate = this.bookingForm.value.checkInDate;
    const checkOutDate = this.bookingForm.value.checkOutDate;

    if (!this.hasValidDateRange(checkInDate, checkOutDate)) {
      this.bookingError = 'Check-out date must be after check-in date.';
      return;
    }

    const booking: BookingRequest = {
      id: 0,
      roomID: this.selectedRoom.id,
      customerName: this.bookingForm.value.customerName,
      customerId: 'string',
      customerPhone: this.bookingForm.value.customerPhone,
      checkInDate: this.toApiDate(checkInDate),
      checkOutDate: this.toApiDate(checkOutDate),
      totalPrice: Math.round(this.calculateTotalPrice(this.selectedRoom.pricePerNight)),
      isConfirmed: true
    };
    this.bookingLoading = true;

    this.createBooking(booking);
  }

  reset() {
    this.filterForm.reset();
    this.filteredRooms = this.rooms;
  }

  getRoomImage(room: Room): string | null {
    return room.images?.find(image => !this.isBrokenImage(image.source))?.source ?? null;
  }

  handleImageError(event: Event) {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }

  private isBrokenImage(source: string): boolean {
    return [...this.brokenImageNames].some(fileName => source.includes(fileName));
  }

  private hasValidDateRange(checkInDate: string, checkOutDate: string): boolean {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    return Number.isFinite(checkIn.getTime()) &&
      Number.isFinite(checkOut.getTime()) &&
      checkOut.getTime() > checkIn.getTime();
  }

  private toApiDate(date: string): string {
    return `${date}T00:00:00.000Z`;
  }

  private createBooking(booking: BookingRequest): void {
    this.hotelService.createBooking(booking)
      .subscribe({
        next: () => {
          alert('Room booked successfully');

          this.saveLocalBooking(booking);
          this.bookingForm.reset();
          this.selectedRoom = null;
          this.bookingLoading = false;
        },
        error: (err) => {
          this.bookingError = this.getBookingError(err);
          this.bookingLoading = false;
        }
      });
  }

  private getBookingError(error: any): string {
    if (typeof error?.error === 'string') {
      return error.error;
    }

    if (error?.error?.message) {
      return error.error.message;
    }

    if (error?.status === 400) {
      return 'Booking failed. The room may already be booked for these dates.';
    }

    if (error?.status === 504) {
      return 'Booking server timed out. Please try again in a moment.';
    }

    return 'Booking failed. Please check the dates and try again.';
  }

  private saveLocalBooking(booking: BookingRequest): void {
    const localBooking = {
      ...booking,
      id: booking.id || Date.now()
    };

    const bookings = this.getLocalBookings()
      .filter(item => this.getBookingKey(item) !== this.getBookingKey(localBooking));

    bookings.unshift(localBooking);
    localStorage.setItem('localBookings', JSON.stringify(bookings));
  }

  private getLocalBookings(): BookingRequest[] {
    try {
      const bookings = JSON.parse(localStorage.getItem('localBookings') || '[]');
      return Array.isArray(bookings) ? bookings : [];
    } catch {
      return [];
    }
  }

  private getBookingKey(booking: BookingRequest): string {
    return [
      booking.id,
      booking.roomID,
      booking.checkInDate,
      booking.checkOutDate,
      booking.customerName,
      booking.customerPhone
    ].join('|');
  }
}
