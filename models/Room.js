const db = require('../config/db');

function toRoom(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    beds: row.beds,
    maxGuests: row.max_guests,
    pricePerNight: Number(row.price_per_night),
    imageUrl: row.image_url,
  amenities: Array.isArray(row.amenities)
  ? row.amenities
  : row.amenities
    ? String(row.amenities).split(',').map(item => item.trim()).filter(Boolean)
    : [],
    hotel: {
      id: row.hotel_id,
      name: row.hotel_name,
      city: row.city,
      address: row.address,
      rating: Number(row.rating),
      distanceKm: Number(row.distance_km),
      description: row.description
    }
  };
}

async function findAvailable({ location, checkIn, checkOut, guests }) {
  const conditions = ['r.is_active = 1'];
  const values = [];

  if (location) {
    conditions.push('(h.city LIKE ? OR h.name LIKE ?)');
    values.push(`%${location}%`, `%${location}%`);
  }
  if (guests) {
    conditions.push('r.max_guests >= ?');
    values.push(Number(guests));
  }
  // Two ranges overlap if an existing stay starts before the requested checkout
  // and ends after the requested check-in. This also allows same-day turnover.
  if (checkIn && checkOut) {
    conditions.push(`NOT EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.room_id = r.id
        AND b.status = 'confirmed'
        AND b.check_in < ?
        AND b.check_out > ?
    )`);
    values.push(checkOut, checkIn);
  }

  const [rows] = await db.execute(
    `SELECT r.*, h.id AS hotel_id, h.name AS hotel_name, h.city, h.address,
            h.rating, h.distance_km, h.description
     FROM rooms r
     INNER JOIN hotels h ON h.id = r.hotel_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY h.rating DESC, r.price_per_night ASC`,
    values
  );
  return rows.map(toRoom);
}

async function findById(id) {
  const [rows] = await db.execute(
    `SELECT r.*, h.id AS hotel_id, h.name AS hotel_name, h.city, h.address,
            h.rating, h.distance_km, h.description
     FROM rooms r
     INNER JOIN hotels h ON h.id = r.hotel_id
     WHERE r.id = ? AND r.is_active = 1`,
    [id]
  );
  return rows.length ? toRoom(rows[0]) : null;
}

module.exports = { findAvailable, findById };
