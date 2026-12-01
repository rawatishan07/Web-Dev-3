require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing collections for a clean, repeatable seed
    await Promise.all([
      Registration.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({})
    ]);

    const admin = await User.create({
      name: 'Campus Admin',
      email: 'admin@eventsphere.com',
      password: 'Password123',
      department: 'Student Affairs',
      role: 'admin'
    });

    const student = await User.create({
      name: 'Aarav Sharma',
      email: 'user@eventsphere.com',
      password: 'Password123',
      department: 'Computer Science',
      role: 'user'
    });

    const events = await Event.create([
      {
        title: 'MERN Stack Bootcamp',
        description:
          'Hands-on workshop covering REST APIs with Express, MongoDB schemas, JWT auth, and React integration.',
        category: 'Workshop',
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        venue: 'Block A - Seminar Hall 2',
        totalSeats: 60,
        availableSeats: 59,
        createdBy: admin._id
      },
      {
        title: 'Hackathon 2026: Build for Campus',
        description:
          '24-hour team coding challenge to solve real campus problems with web and mobile apps.',
        category: 'Tech',
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        venue: 'Main Auditorium',
        totalSeats: 120,
        availableSeats: 120,
        createdBy: admin._id
      },
      {
        title: 'Resume & Interview Prep Clinic',
        description:
          'Mock technical interviews and portfolio reviews conducted by industry mentors and alumni.',
        category: 'Career',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        venue: 'Placement Cell Room 101',
        totalSeats: 40,
        availableSeats: 40,
        createdBy: admin._id
      },
      {
        title: 'Annual Cultural Night: Rhythm & Lights',
        description:
          'Music, dance, and drama showcase featuring student bands and cultural clubs.',
        category: 'Cultural',
        date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        venue: 'Open Air Amphitheatre',
        totalSeats: 250,
        availableSeats: 250,
        createdBy: admin._id
      },
      {
        title: 'Inter-Department Badminton Cup',
        description:
          'Singles and doubles knockout tournament open to all undergraduate and postgraduate students.',
        category: 'Sports',
        date: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
        venue: 'Indoor Sports Complex',
        totalSeats: 32,
        availableSeats: 32,
        createdBy: admin._id
      },
      {
        title: 'Cloud & Docker Deployment 101',
        description:
          'Learn how to containerize Node.js backends and deploy full-stack applications to the cloud.',
        category: 'Tech',
        date: new Date(Date.now() + 27 * 24 * 60 * 60 * 1000),
        venue: 'CS Lab 304',
        totalSeats: 45,
        availableSeats: 45,
        createdBy: admin._id
      }
    ]);

    await Registration.create({
      user: student._id,
      event: events[0]._id,
      ticketCode: 'EVT-DEMO01',
      status: 'Confirmed',
      notes: 'Looking forward to the Express + JWT session!'
    });

    console.log('Database seeded successfully!');
    console.log('Admin Login -> email: admin@eventsphere.com | password: Password123');
    console.log('User  Login -> email: user@eventsphere.com  | password: Password123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error.message);
    process.exit(1);
  }
};

seedData();
