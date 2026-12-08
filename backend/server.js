require('dotenv').config({ path: require('node:path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const registerReminderListener = require('./listeners/reminderListener');

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Endpoint not found.' }));
app.use(errorHandler);

async function start() {
  await connectDB();
  registerReminderListener();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log('MediSlot listening on port ' + port));
}

if (require.main === module) {
  start().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
