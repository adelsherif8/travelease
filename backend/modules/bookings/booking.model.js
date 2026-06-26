class Booking {
  constructor({ booking_id, user_id, trip_id, num_travelers, total_price, booking_date, status }) {
    this.bookingId    = booking_id;
    this.userId       = user_id;
    this.tripId       = trip_id;
    this.numTravelers = num_travelers;
    this.totalPrice   = total_price;
    this.bookingDate  = booking_date;
    this.status       = status;
  }
}

module.exports = Booking;
