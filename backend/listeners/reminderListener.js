const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date ? date.toISOString().split('T')[0] : String(date);

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | slot=${timeSlot}`
    );

    // Simulate 2-second SMS reminder dispatch without blocking HTTP response
    await delay(2000);

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | appointmentNo=${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()}:`, err.message);
  }
});

appointmentEvents.on('error', (err) => {
  console.error(`[REMINDER] emitter error ${new Date().toISOString()}:`, err.message);
});
