require('dotenv').config();

const express = require('express');
const path = require('path');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'BookMyStay API' });
});

app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong. Please try again.'
  });
});

app.listen(port, () => {
  console.log(`BookMyStay is running at http://localhost:${port}`);
});
