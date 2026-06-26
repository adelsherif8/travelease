class Hotel {
  constructor({ hotel_id, destination_id, name, address, rating, price_per_night }) {
    this.hotelId       = hotel_id;
    this.destinationId = destination_id;
    this.name          = name;
    this.address       = address;
    this.rating        = rating;
    this.pricePerNight = price_per_night;
  }
}

module.exports = Hotel;
