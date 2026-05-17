import { Component, OnInit } from '@angular/core';
import { Hotelservice } from '../../core/services/hotel.servise';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
    hotels: any[] = [];

  constructor(private hotelService: Hotelservice) {}

  ngOnInit(): void {
    this.hotelService.getHotels().subscribe(res => {
      this.hotels = res.slice(0, 3);
    });
  }
}
