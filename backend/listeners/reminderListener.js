const appointmentEvents = require('../events/appointmentEvents');

let registered = false;

function timestamp() {
  return new Date().toISOString();
}

function registerReminderListener() {
  if (registered) return;
  registered = true;

  appointmentEvents.on('appointment-booked', async appointment => {
    console.log(`[REMINDER] start ${timestamp()} ${appointment.appointmentNo}`);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`[REMINDER] done ${timestamp()} ${appointment.appointmentNo}`);
    } catch (error) {
      console.error(`[REMINDER] failed ${timestamp()} ${appointment.appointmentNo}: ${error.message}`);
    }
  });
}

module.exports = registerReminderListener;
