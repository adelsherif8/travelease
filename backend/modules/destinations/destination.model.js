class Destination {
  constructor({ destination_id, name, country, city, description, image_url, price_per_person }) {
    this.destinationId   = destination_id;
    this.name            = name;
    this.country         = country;
    this.city            = city;
    this.description     = description;
    this.imageUrl        = image_url;
    this.pricePerPerson  = price_per_person;
  }
}

module.exports = Destination;
