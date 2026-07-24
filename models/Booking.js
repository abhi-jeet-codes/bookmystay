const db = require('../config/db');

function confirmationCode() {
  const token = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `BMS-${Date.now().toString().slice(-6)}-${token}`;
}

async function create(booking) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [roomRows] = await connection.execute(
      'SELECT id, max_guests, price_per_night FROM rooms WHERE id = ? AND is_active = 1 FOR UPDATE',
      [booking.roomId]
    );
    if (!roomRows.length) {
      const error = new Error('This room is no longer available.');
      error.status = 404;
      throw error;
    }
    const room = roomRows[0];
    if (booking.guests > room.max_guests) {
      const error = new Error(`This room accommodates up to ${room.max_guests} guests.`);
      error.status = 400;
      throw error;
    }

    // Lock matching rows so concurrent requests cannot book the same dates.
    const [conflicts] = await connection.execute(
      `SELECT id FROM bookings
       WHERE room_id = ? AND status = 'confirmed'
         AND check_in < ? AND check_out > ?
       FOR UPDATE`,
      [booking.roomId, booking.checkOut, booking.checkIn]
    );
    if (conflicts.length) {
      const error = new Error('Those dates were just booked. Please choose another room or stay.');
      error.status = 409;
      throw error;
    }

    const nights = Math.round((new Date(`${booking.checkOut}T00:00:00Z`) - new Date(`${booking.checkIn}T00:00:00Z`)) / 86400000);
    const totalPrice = Number(room.price_per_night) * nights;
    const reference = confirmationCode();
    const [result] = await connection.execute(
      `INSERT INTO bookings
       (room_id, guest_name, guest_email, guest_phone, check_in, check_out, guests, total_price, reference_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [booking.roomId, booking.guestName, booking.guestEmail, booking.guestPhone || null,
        booking.checkIn, booking.checkOut, booking.guests, totalPrice, reference]
    );
    await connection.commit();
    return { id: result.insertId, reference, nights, totalPrice };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cancel(reference) {
  const [result] = await db.execute(
    `UPDATE bookings SET status = 'cancelled', cancelled_at = NOW()
     WHERE reference_code = ? AND status = 'confirmed'`,
    [reference]
  );
  return result.affectedRows > 0;
}

module.exports = { create, cancel };
