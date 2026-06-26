require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const userRoutes        = require('./modules/users/user.routes');
const destinationRoutes = require('./modules/destinations/destination.routes');
const tripRoutes        = require('./modules/trips/trip.routes');
const bookingRoutes     = require('./modules/bookings/booking.routes');
const paymentRoutes     = require('./modules/payments/payment.routes');
const reviewRoutes      = require('./modules/reviews/review.routes');
const hotelRoutes       = require('./modules/hotels/hotel.routes');
const guideRoutes       = require('./modules/guides/guide.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/users',        userRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/trips',        tripRoutes);
app.use('/api/bookings',     bookingRoutes);
app.use('/api/payments',     paymentRoutes);
app.use('/api/reviews',      reviewRoutes);
app.use('/api/hotels',       hotelRoutes);
app.use('/api/guides',       guideRoutes);

app.get('/', (_req, res) => res.json({ message: 'Travel Agency API is running 🚀' }));

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

app.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`));
