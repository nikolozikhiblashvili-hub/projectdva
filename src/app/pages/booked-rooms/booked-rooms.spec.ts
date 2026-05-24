import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { BookedRooms } from './booked-rooms';
import { Hotelservice } from '../../core/services/hotel.servise';

describe('BookedRooms', () => {
  let component: BookedRooms;
  let fixture: ComponentFixture<BookedRooms>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [BookedRooms],
      providers: [
        {
          provide: Hotelservice,
          useValue: {
            getBookings: () => of([]),
            cancelBooking: () => of(null),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookedRooms);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
