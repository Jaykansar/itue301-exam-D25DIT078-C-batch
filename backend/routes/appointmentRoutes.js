const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const STATUS_PROGRESSION = ['booked', 'checked-in', 'in-consultation', 'completed'];

const generateAppointmentNo = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
};

// POST /api/v1/appointments - Patient only
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot } = req.body;
      const visitType = req.body.visitType || 'in-person';
      const normalizedDate = req.normalizedDate;

      // (a) Verify doctor exists and is available
      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Doctor does not exist or is currently unavailable',
        });
      }

      // (b) Check slot clash (non-cancelled appointment on same doctor, date, timeSlot)
      const existingAppointment = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingAppointment) {
        return res.status(409).json({
          success: false,
          message: 'This time slot is already booked for the selected doctor',
        });
      }

      // (c) Compute fee on server (ignore any client-supplied fee)
      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      // (d) Generate unique appointmentNo
      const appointmentNo = generateAppointmentNo();

      // (e) Save and return 201
      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      const populated = await Appointment.findById(appointment._id).populate(
        'doctorId',
        'name specialization'
      );

      // Emit background SMS reminder event without blocking 201 response
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalizedDate,
        timeSlot,
      });

      res.status(201).json({
        success: true,
        appointmentNo: appointment.appointmentNo,
        appointment: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/appointments/my - Patient only
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel - Owner only
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment with status '${appointment.status}'. Only booked appointments can be cancelled`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization'
    );

    res.status(200).json({
      success: true,
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status - Doctor only (forward-only progression)
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const currentIndex = STATUS_PROGRESSION.indexOf(appointment.status);
    if (currentIndex === -1 || currentIndex === STATUS_PROGRESSION.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance status from '${appointment.status}'`,
      });
    }

    const nextExpectedStatus = STATUS_PROGRESSION[currentIndex + 1];
    const requestedStatus = req.body?.status;

    if (requestedStatus !== undefined && requestedStatus !== nextExpectedStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Next allowed status is '${nextExpectedStatus}'`,
      });
    }

    appointment.status = nextExpectedStatus;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization'
    );

    res.status(200).json({
      success: true,
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
