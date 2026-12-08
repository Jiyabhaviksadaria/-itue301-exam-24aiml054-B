const mongoose = require('mongoose');
const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'A valid doctorId is required.' });
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ success: false, message: 'date must use YYYY-MM-DD format.' });
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ success: false, message: 'date is not a valid calendar date.' });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) {
    return res.status(400).json({ success: false, message: 'Appointments cannot be booked in the past.' });
  }
  if (!slots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is not an available appointment slot.' });
  }
  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video.' });
  }
  req.appointmentInput = { doctorId, date: parsedDate, timeSlot, visitType };
  next();
};
