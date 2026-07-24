const Booking = require('../models/Booking');

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

async function create(req, res, next) {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut, guests } = req.body;
    const parsedRoomId = Number(roomId);
    const parsedGuests = Number(guests);
    if (!Number.isInteger(parsedRoomId) || parsedRoomId < 1 || !guestName?.trim() || !guestEmail?.trim()) {
      return res.status(400).json({ message: 'Room, guest name, and email are required.' });
    }
    if (!/^\S+@\S+\.\S+$/.test(guestEmail.trim())) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (!validDate(checkIn) || !validDate(checkOut) || checkIn >= checkOut) {
      return res.status(400).json({ message: 'Choose a valid check-in and later check-out date.' });
    }
    if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 12) {
      return res.status(400).json({ message: 'Guests must be between 1 and 12.' });
    }

    const booking = await Booking.create({
      roomId: parsedRoomId,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim().toLowerCase(),
      guestPhone: guestPhone?.trim(),
      checkIn,
      checkOut,
      guests: parsedGuests
    });
    res.status(201).json({ message: 'Your stay is confirmed!', booking });
  } catch (error) {
    next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const cancelled = await Booking.cancel(req.params.reference);
    if (!cancelled) return res.status(404).json({ message: 'A confirmed booking with that reference was not found.' });
    res.json({ message: 'Your booking has been cancelled.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { create, cancel };
