require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Course = require('./models/Course');

const courses = [
  {
    courseCode: 'CS101',
    title: 'Introduction to Computer Science',
    description: 'Foundational concepts of computing, algorithms, and problem-solving using Python.',
    instructor: 'Dr. Sarah Mitchell',
    department: 'Computer Science',
    credits: 4,
    capacity: 40,
    enrolled: 0,
    schedule: 'Mon/Wed 9:00 - 10:30 AM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'CS201',
    title: 'Data Structures and Algorithms',
    description: 'Study of fundamental data structures including arrays, trees, graphs, and their associated algorithms.',
    instructor: 'Prof. James Walker',
    department: 'Computer Science',
    credits: 4,
    capacity: 35,
    enrolled: 0,
    schedule: 'Tue/Thu 11:00 AM - 12:30 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'CS301',
    title: 'Database Systems',
    description: 'Relational database design, SQL, normalization, and an introduction to NoSQL databases.',
    instructor: 'Dr. Emily Chen',
    department: 'Computer Science',
    credits: 3,
    capacity: 30,
    enrolled: 0,
    schedule: 'Mon/Wed 2:00 - 3:15 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'CS401',
    title: 'Web Application Development',
    description: 'Full-stack web development using modern frameworks, RESTful APIs, and deployment practices.',
    instructor: 'Prof. David Kumar',
    department: 'Computer Science',
    credits: 3,
    capacity: 30,
    enrolled: 0,
    schedule: 'Tue/Thu 2:00 - 3:15 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'MATH101',
    title: 'Calculus I',
    description: 'Limits, derivatives, and integrals of single-variable functions with applications.',
    instructor: 'Dr. Robert Hayes',
    department: 'Mathematics',
    credits: 4,
    capacity: 45,
    enrolled: 0,
    schedule: 'Mon/Wed/Fri 10:00 - 10:50 AM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'MATH201',
    title: 'Linear Algebra',
    description: 'Vectors, matrices, linear transformations, eigenvalues, and applications to systems of equations.',
    instructor: 'Prof. Lisa Nakamura',
    department: 'Mathematics',
    credits: 3,
    capacity: 35,
    enrolled: 0,
    schedule: 'Tue/Thu 9:00 - 10:15 AM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'PHYS101',
    title: 'General Physics I',
    description: 'Mechanics, thermodynamics, and wave motion with laboratory experiments.',
    instructor: 'Dr. Alan Parker',
    department: 'Physics',
    credits: 4,
    capacity: 40,
    enrolled: 0,
    schedule: 'Mon/Wed 11:00 AM - 12:30 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'PHYS201',
    title: 'Electromagnetism',
    description: 'Electric and magnetic fields, circuits, electromagnetic waves, and optics.',
    instructor: 'Prof. Maria Gonzalez',
    department: 'Physics',
    credits: 4,
    capacity: 30,
    enrolled: 0,
    schedule: 'Tue/Thu 1:00 - 2:30 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'CHEM101',
    title: 'General Chemistry',
    description: 'Atomic structure, chemical bonding, stoichiometry, and states of matter.',
    instructor: 'Dr. Patricia Okafor',
    department: 'Chemistry',
    credits: 4,
    capacity: 40,
    enrolled: 0,
    schedule: 'Mon/Wed/Fri 1:00 - 1:50 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'ENG101',
    title: 'English Composition',
    description: 'Academic writing, critical reading, argumentation, and research methodology.',
    instructor: 'Prof. Thomas Reed',
    department: 'English',
    credits: 3,
    capacity: 25,
    enrolled: 0,
    schedule: 'Tue/Thu 10:00 - 11:15 AM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'BUS101',
    title: 'Principles of Management',
    description: 'Organizational theory, leadership, planning, and decision-making in business contexts.',
    instructor: 'Dr. Karen Williams',
    department: 'Business',
    credits: 3,
    capacity: 50,
    enrolled: 0,
    schedule: 'Mon/Wed 3:30 - 4:45 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'BUS201',
    title: 'Financial Accounting',
    description: 'Fundamentals of financial reporting, accounting principles, and financial statement analysis.',
    instructor: 'Prof. Michael Torres',
    department: 'Business',
    credits: 3,
    capacity: 40,
    enrolled: 0,
    schedule: 'Tue/Thu 3:30 - 4:45 PM',
    semester: 'Fall 2026',
  },
  {
    courseCode: 'PSY101',
    title: 'Introduction to Psychology',
    description: 'Survey of major psychological theories, research methods, and applications to behavior.',
    instructor: 'Dr. Jennifer Liu',
    department: 'Psychology',
    credits: 3,
    capacity: 50,
    enrolled: 0,
    schedule: 'Mon/Wed 9:00 - 10:15 AM',
    semester: 'Fall 2026',
  },
];

const seedCourses = async () => {
  try {
    await connectDB();

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');

    // Insert seed courses
    const inserted = await Course.insertMany(courses);
    console.log(`Seeded ${inserted.length} courses successfully`);

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedCourses();
