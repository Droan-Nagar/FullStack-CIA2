const express = require('express');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/enrollments — enroll in a course
router.post('/', auth, async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    // Check if course exists and has capacity
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ message: 'This course is full' });
    }

    // Check for existing enrollment
    const existing = await Enrollment.findOne({
      studentId: req.student._id,
      courseId,
      status: 'active',
    });

    if (existing) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    // Check if previously dropped — reactivate
    const dropped = await Enrollment.findOne({
      studentId: req.student._id,
      courseId,
      status: 'dropped',
    });

    let enrollment;
    if (dropped) {
      dropped.status = 'active';
      dropped.enrollmentDate = new Date();
      enrollment = await dropped.save();
    } else {
      enrollment = await Enrollment.create({
        studentId: req.student._id,
        courseId,
      });
    }

    // Increment enrolled count
    course.enrolled += 1;
    await course.save();

    // Populate course data for response
    await enrollment.populate('courseId');

    res.status(201).json(enrollment);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/enrollments/my — get current student's enrollments
router.get('/my', auth, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      studentId: req.student._id,
      status: 'active',
    })
      .populate('courseId')
      .sort({ enrollmentDate: -1 });

    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/enrollments/:id — drop a course
router.delete('/:id', auth, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      _id: req.params.id,
      studentId: req.student._id,
      status: 'active',
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    enrollment.status = 'dropped';
    await enrollment.save();

    // Decrement enrolled count
    await Course.findByIdAndUpdate(enrollment.courseId, {
      $inc: { enrolled: -1 },
    });

    res.json({ message: 'Course dropped successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
