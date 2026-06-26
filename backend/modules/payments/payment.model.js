class Payment {
  constructor({ payment_id, booking_id, amount, payment_method, payment_status, payment_date }) {
    this.paymentId     = payment_id;
    this.bookingId     = booking_id;
    this.amount        = amount;
    this.paymentMethod = payment_method;
    this.paymentStatus = payment_status;
    this.paymentDate   = payment_date;
  }
}

module.exports = Payment;
