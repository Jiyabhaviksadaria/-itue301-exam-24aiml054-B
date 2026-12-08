const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

async function createAppointmentNumber() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const appointmentNo = `MS${Date.now()}${crypto.randomInt(1000, 10000)}`;
    if (!(await Appointment.exists({ appointmentNo }))) return appointmentNo;
  }
  throw new Error('Could not generate a unique appointment number. Please retry.');
}

exports.create = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable.' });
    }
    const occupied = await Appointment.exists({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
    if (occupied) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked.' });
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo: await createAppointmentNumber(), patientId: req.user.id,
      doctorId, date, timeSlot, visitType, fee
    });
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctor: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });
    return res.status(201).json({ success: true, data: appointment });
  } catch (error) { return next(error); }
};

exports.mine = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');
    return res.json({ success: true, data: appointments });
  } catch (error) { return next(error); }
};

exports.cancel = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment id.' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment.' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    return res.json({ success: true, data: appointment });
  } catch (error) { return next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment id.' });
    }
    const allowedNext = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
    const { status } = req.body || {};
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (allowedNext[appointment.status] !== status) {
      return res.status(400).json({ success: false, message: 'Status must advance exactly one step: booked, checked-in, in-consultation, completed.' });
    }
    const doctor = await Doctor.findById(appointment.doctorId).select('name');
    const user = await require('../models/User').findById(req.user.id).select('name');
    if (!doctor || !user || doctor.name !== user.name) {
      return res.status(403).json({ success: false, message: 'Doctors may only update appointments for their own profile.' });
    }
    appointment.status = status;
    await appointment.save();
    return res.json({ success: true, data: appointment });
  } catch (error) { return next(error); }
};
