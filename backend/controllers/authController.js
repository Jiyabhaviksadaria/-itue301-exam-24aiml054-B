const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
  return jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email and password are required.' });
    }
    if (phone !== undefined && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'phone must contain exactly 10 digits.' });
    }
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
    return res.status(201).json({ success: true, data: { user: publicUser(user), token: createToken(user) } });
  } catch (error) { return next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required.' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    return res.json({ success: true, data: { user: publicUser(user), token: createToken(user) } });
  } catch (error) { return next(error); }
};
