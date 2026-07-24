const Room = require('../models/Room');

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

async function listAvailable(req, res, next) {
  try {
    const { location = '', checkIn, checkOut, guests } = req.query;
    if ((checkIn || checkOut) && (!validDate(checkIn) || !validDate(checkOut) || checkIn >= checkOut)) {
      return res.status(400).json({ message: 'Choose a valid check-in and later check-out date.' });
    }
    if (guests && (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > 12)) {
      return res.status(400).json({ message: 'Guests must be between 1 and 12.' });
    }
    const rooms = await Room.findAvailable({ location: location.trim(), checkIn, checkOut, guests });
    res.json({ count: rooms.length, rooms });
  } catch (error) {
    next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    res.json({ room });
  } catch (error) {
    next(error);
  }
}

module.exports = { listAvailable, getOne };
