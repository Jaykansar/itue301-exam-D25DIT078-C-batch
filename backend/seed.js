const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Doctor = require('./models/Doctor');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medislot';

const seedDoctors = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Kulkarni',
    specialization: 'Neurology',
    consultationFee: 1200,
    isAvailable: false,
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const existingDoctors = await Doctor.countDocuments();
    if (existingDoctors === 0) {
      await Doctor.insertMany(seedDoctors);
      console.log(`Seeded ${seedDoctors.length} doctors`);
    } else {
      console.log(`Doctors already present (${existingDoctors}), skipping doctor insert`);
    }

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: 'Password@123',
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor account: doctor@medislot.com / Password@123');
    } else {
      console.log('Doctor account already exists');
    }

    const patientEmail = 'patient@medislot.com';
    const existingPatientUser = await User.findOne({ email: patientEmail });
    if (!existingPatientUser) {
      await User.create({
        name: 'Aarav Patel',
        email: patientEmail,
        password: 'Password@123',
        phone: '9123456789',
        role: 'patient',
      });
      console.log('Seeded patient account: patient@medislot.com / Password@123');
    } else {
      console.log('Patient account already exists');
    }

    await mongoose.disconnect();
    console.log('Seed completed');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
