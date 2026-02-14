const { pool } = require('../../config/db');
const { createNotification } = require('../notifications/notification.service');

exports.assignCourseToStudent = async (req, res) => {
  try {
    const { user_id, course_id } = req.body;

    if (!user_id || !course_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id and course_id are required',
      });
    }

    const [students] = await pool.query(
      'SELECT id, role FROM users WHERE id = ?',
      [user_id]
    );
    if (!students.length || students[0].role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const [courses] = await pool.query(
      'SELECT id, title FROM courses WHERE id = ? AND is_deleted = FALSE',
      [course_id]
    );
    if (!courses.length) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    await pool.query(
      `
      INSERT INTO enrollments (user_id, course_id, assigned_by_admin_id, status, assigned_at)
      VALUES (?, ?, ?, 'approved', NOW())
      ON DUPLICATE KEY UPDATE
        assigned_by_admin_id = VALUES(assigned_by_admin_id),
        status = 'approved',
        assigned_at = NOW()
      `,
      [user_id, course_id, req.user.id]
    );

    await createNotification({
      userId: Number(user_id),
      title: 'New course assigned',
      message: `You have been assigned a new course: ${courses[0].title}`,
    });

    res.status(201).json({
      success: true,
      message: 'Course assigned successfully',
    });
  } catch (error) {
    console.error('Assign course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning course',
    });
  }
};
