import { Component, OnInit } from '@angular/core';
import { Hotel } from '../../core/services/models/hotel.model';
import { Hotelservice } from '../../core/services/hotel.servise';
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-hotels',
  templateUrl: './hotels.html',
  imports: [CommonModule, FormsModule,RouterModule],
})
export class HotelsComponent implements OnInit {
   hotels: any[] = [];
  filteredHotels: any[] = [];

  city = '';

  constructor(private hotelService: Hotelservice) {
   
  }

  ngOnInit(): void {
    this.hotelService.getHotels().subscribe(res => {
      this.hotels = res;
      this.filteredHotels = res;
      console.log('Hotels loaded:', res);
    });
  }

  filterHotels() {
    this.filteredHotels = this.hotels.filter(h =>
      h.city.toLowerCase().includes(this.city.toLowerCase())
    );
  }
}
