class Trip {
  constructor({ trip_id, destination_id, title, start_date, end_date, available_seats, total_seats, status }) {
    this.tripId          = trip_id;
    this.destinationId   = destination_id;
    this.title           = title;
    this.startDate       = start_date;
    this.endDate         = end_date;
    this.availableSeats  = available_seats;
    this.totalSeats      = total_seats;
    this.status          = status;
  }
}

module.exports = Trip;
