const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

exports.list = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, data: cachedDoctors });
    }
    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');
    const doctorData = doctors.map(doctor => doctor.toObject());
    cache.set(DOCTORS_CACHE_KEY, doctorData);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, data: doctorData });
  } catch (error) { return next(error); }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor id.' });
    }
    const fields = Object.keys(req.body || {});
    if (fields.length !== 1 || fields[0] !== 'isAvailable' || typeof req.body.isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Only the boolean isAvailable field may be updated.' });
    }
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    const userName = await require('../models/User').findById(req.user.id).select('name');
    if (!userName || doctor.name !== userName.name) {
      return res.status(403).json({ success: false, message: 'Doctors may only update their own availability.' });
    }
    doctor.isAvailable = req.body.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);
    return res.json({ success: true, data: doctor });
  } catch (error) { return next(error); }
};
