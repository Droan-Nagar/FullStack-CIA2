require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Student = require('./models/Student');

const students = [
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'password123',
    phone: '555-0101',
    department: 'Computer Science'
  },
  {
    name: 'Bob Smith',
    email: 'bob@example.com',
    password: 'password123',
    phone: '555-0102',
    department: 'Mathematics'
  },
  {
    name: 'Charlie Davis',
    email: 'charlie@example.com',
    password: 'password123',
    phone: '555-0103',
    department: 'Physics'
  }
];

const seedStudents = async () => {
  try {
    await connectDB();
    
    // Check and create individually to trigger pre-save hooks (for ID and password hashing! insertMany skips pre-save hooks often depending on mongoose version, but Student.create() ensures it!)
    let count = 0;
    for (const data of students) {
      const existing = await Student.findOne({ email: data.email });
      if (!existing) {
        await Student.create(data);
        count++;
      }
    }
    
    console.log(`Seeded ${count} dummy students successfully`);
    console.log('\nYou can now login with:');
    console.log('Email: alice@example.com / Password: password123');
    console.log('Email: bob@example.com / Password: password123');
    console.log('Email: charlie@example.com / Password: password123');
    
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedStudents();
