export interface Room {
  id: number;
  name: string;
  hotelId: number;
  roomTypeId: number;
  pricePerNight: number;
  available: boolean;
  maximumGuests: number;
  bookedDates?: { date: string }[];
  images?: { source: string }[];
}

export interface RoomType {
  id: number;
  name: string;
}