import { Component, OnInit } from '@angular/core';
import { Hotelservice } from '../../core/services/hotel.servise';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  hotels: any[] = [];
  loading = false;
  error = '';

  constructor(private hotelService: Hotelservice) {}

  ngOnInit(): void {
    this.loading = true;
    this.error = '';

    this.hotelService.getHotels().subscribe({
      next: (hotels) => {
        this.hotels = hotels.slice(0, 3);
        this.loading = false;
      },
      error: () => {
        this.hotels = [];
        this.loading = false;
        this.error = 'Featured hotels could not be loaded right now.';
      },
    });
  }
}
