class Review {
  constructor({ review_id, user_id, destination_id, rating, comment, created_at }) {
    this.reviewId      = review_id;
    this.userId        = user_id;
    this.destinationId = destination_id;
    this.rating        = rating;
    this.comment       = comment;
    this.createdAt     = created_at;
  }
}

module.exports = Review;
