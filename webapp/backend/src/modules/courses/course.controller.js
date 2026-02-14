const { pool } = require('../../config/db');

const buildCourseStatsQuery = `
  SELECT
    c.*,
    u.name as instructor_name,
    COUNT(DISTINCT l.id) as lecture_count,
    COUNT(DISTINCT t.id) as topic_count,
    COUNT(DISTINCT e.id) as enrollment_count
  FROM courses c
  LEFT JOIN users u ON c.created_by = u.id
  LEFT JOIN lectures l ON c.id = l.course_id
  LEFT JOIN topics t ON c.id = t.course_id
  LEFT JOIN enrollments e ON c.id = e.course_id
`;

// @desc    Get all active courses
// @route   GET /api/courses
// @access  Private
exports.getAllCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(`
      ${buildCourseStatsQuery}
      WHERE c.is_deleted = FALSE
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching courses',
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
exports.getCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    const [courses] = await pool.query(
      `
      SELECT
        c.*,
        u.name as instructor_name,
        u.email as instructor_email
      FROM courses c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ?
        AND c.is_deleted = FALSE
      `,
      [courseId]
    );

    if (!courses.length) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    if (req.user.role === 'student') {
      const [enrollments] = await pool.query(
        `
        SELECT id
        FROM enrollments
        WHERE user_id = ?
          AND course_id = ?
          AND status = 'approved'
        LIMIT 1
        `,
        [req.user.id, courseId]
      );

      if (!enrollments.length) {
        return res.status(403).json({
          success: false,
          message: 'You are not assigned to this course',
        });
      }
    }

    const [topics] = await pool.query(
      `
      SELECT *
      FROM topics
      WHERE course_id = ?
      ORDER BY created_at ASC
      `,
      [courseId]
    );

    const [lectures] = await pool.query(
      `
      SELECT
        l.*,
        COALESCE(lp.completed, FALSE) AS completed,
        COALESCE(lp.watched_seconds, 0) AS watched_seconds,
        COALESCE(lp.last_position, 0) AS last_position
      FROM lectures l
      LEFT JOIN lecture_progress lp
        ON lp.lecture_id = l.id
       AND lp.user_id = ?
      WHERE l.course_id = ?
      ORDER BY l.created_at ASC, l.id ASC
      `,
      [req.user.id, courseId]
    );

    const topicsWithLectures = topics.map((topic) => ({
      ...topic,
      lectures: lectures.filter((lecture) => Number(lecture.topic_id) === Number(topic.id)),
    }));

    const course = {
      ...courses[0],
      topics: topicsWithLectures,
      lectures,
    };

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching course',
    });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Admin
exports.createCourse = async (req, res) => {
  try {
    const { title, description, thumbnail } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide course title',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO courses (title, description, thumbnail, created_by) VALUES (?, ?, ?, ?)',
      [title, description || null, thumbnail || null, req.user.id]
    );

    const [courses] = await pool.query(
      'SELECT * FROM courses WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: courses[0],
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating course',
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
exports.updateCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const { title, description, thumbnail } = req.body;

    const [courses] = await pool.query('SELECT * FROM courses WHERE id = ?', [courseId]);

    if (!courses.length) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const current = courses[0];

    await pool.query(
      'UPDATE courses SET title = ?, description = ?, thumbnail = ? WHERE id = ?',
      [title ?? current.title, description ?? current.description, thumbnail ?? current.thumbnail, courseId]
    );

    const [updatedCourses] = await pool.query('SELECT * FROM courses WHERE id = ?', [courseId]);

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: updatedCourses[0],
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating course',
    });
  }
};

// @desc    Soft delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
exports.deleteCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    const [courses] = await pool.query('SELECT id FROM courses WHERE id = ?', [courseId]);

    if (!courses.length) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    await pool.query('UPDATE courses SET is_deleted = TRUE WHERE id = ?', [courseId]);

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting course',
    });
  }
};
