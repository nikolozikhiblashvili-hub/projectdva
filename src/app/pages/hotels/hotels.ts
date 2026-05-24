import { Component, OnInit } from '@angular/core';
import { Hotelservice } from '../../core/services/hotel.servise';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Hotel } from '../../core/services/models/hotel.model';

@Component({
  selector: 'app-hotels',
  templateUrl: './hotels.html',
  styleUrl: './hotels.css',
  imports: [CommonModule, FormsModule, RouterModule],
})
export class HotelsComponent implements OnInit {
  hotels: Hotel[] = [];
  filteredHotels: Hotel[] = [];

  city = '';
  loading = false;
  error = '';

  constructor(private hotelService: Hotelservice) {}

  ngOnInit(): void {
    this.loadHotels();
  }

  loadHotels(): void {
    this.loading = true;
    this.error = '';

    this.hotelService.getHotels().subscribe({
      next: hotels => {
        console.log('Hotels loaded:', hotels);
        this.hotels = hotels;
        this.filteredHotels = hotels;
        this.loading = false;
      },
      error: () => {
        this.hotels = [];
        this.filteredHotels = [];
        this.loading = false;
        this.error = 'Hotels could not be loaded right now. Please try again in a moment.';
      }
    });
  }

  filterHotels(): void {
    const city = this.city.trim().toLowerCase();

    this.filteredHotels = this.hotels.filter(h =>
      h.city.toLowerCase().includes(city)
    );
  }
}
