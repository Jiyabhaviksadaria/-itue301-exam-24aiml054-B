require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const doctors = [
  { _id: '650000000000000000000001', name: 'Dr. Meera Shah', specialization: 'Cardiology', consultationFee: 1200 },
  { _id: '650000000000000000000002', name: 'Dr. Arjun Menon', specialization: 'Dermatology', consultationFee: 800 },
  { _id: '650000000000000000000003', name: 'Dr. Nisha Patel', specialization: 'Paediatrics', consultationFee: 650, isAvailable: false }
];

async function seed() {
  await connectDB();
  const email = process.env.SEED_DOCTOR_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_DOCTOR_PASSWORD;
  if (!email || !password) throw new Error('Set SEED_DOCTOR_EMAIL and SEED_DOCTOR_PASSWORD in backend/.env.');
  await User.init();
  const account = await User.findOne({ email });
  if (account && account.role !== 'doctor') throw new Error('Seed email belongs to a non-doctor account.');
  if (!account) {
    await User.create({ name: doctors[0].name, email, password: await bcrypt.hash(password, 12), role: 'doctor' });
  }
  for (const { _id, ...doctor } of doctors) {
    await Doctor.updateOne({ _id }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }
  console.log('Doctor profiles and login account are ready.');
}

seed().finally(() => mongoose.disconnect()).catch(error => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
