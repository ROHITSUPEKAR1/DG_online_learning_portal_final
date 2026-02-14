const { pool } = require('../../config/db');

// @desc    Get student dashboard data
// @route   GET /api/dashboard/student
// @access  Private/Student
exports.getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const [assignedCourses] = await pool.query(
      `
      SELECT
        e.id AS enrollment_id,
        e.course_id,
        e.status,
        e.assigned_at,
        c.title,
        c.description,
        c.thumbnail,
        u.name AS instructor_name,
        COUNT(DISTINCT l.id) AS total_lessons,
        COUNT(DISTINCT CASE WHEN lp.completed = TRUE THEN l.id END) AS completed_lessons,
        ROUND(
          CASE
            WHEN COUNT(DISTINCT l.id) = 0 THEN 0
            ELSE (COUNT(DISTINCT CASE WHEN lp.completed = TRUE THEN l.id END) / COUNT(DISTINCT l.id)) * 100
          END,
          2
        ) AS progress
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN lectures l ON l.course_id = c.id
      LEFT JOIN lecture_progress lp ON lp.lecture_id = l.id AND lp.user_id = ?
      WHERE e.user_id = ?
        AND e.status = 'approved'
        AND c.is_deleted = FALSE
      GROUP BY e.id
      ORDER BY e.assigned_at DESC
      `,
      [userId, userId]
    );

    const [watchRows] = await pool.query(
      'SELECT COALESCE(SUM(watched_seconds), 0) AS watched_seconds FROM lecture_progress WHERE user_id = ?',
      [userId]
    );
    const totalWatchedSeconds = Number(watchRows[0]?.watched_seconds || 0);
    const totalWatchHours = Number((totalWatchedSeconds / 3600).toFixed(2));

    const [notificationRows] = await pool.query(
      `
      SELECT
        COUNT(*) AS unread_count
      FROM notifications
      WHERE user_id = ? AND is_read = FALSE
      `,
      [userId]
    );

    const [pendingAssignmentList] = await pool.query(
      `
      SELECT
        a.id,
        a.title,
        a.due_date,
        t.name AS topic_name,
        c.title AS course_title
      FROM assignments a
      JOIN topics t ON t.id = a.subtopic_id
      JOIN courses c ON c.id = t.course_id
      JOIN enrollments e ON e.course_id = c.id AND e.user_id = ? AND e.status = 'approved'
      LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.user_id = ?
      WHERE s.id IS NULL
      ORDER BY a.due_date IS NULL, a.due_date ASC, a.created_at DESC
      LIMIT 5
      `,
      [userId, userId]
    );

    const [recommendedCourses] = await pool.query(
      `
      SELECT
        c.id,
        c.title,
        c.description,
        c.thumbnail,
        u.name AS instructor_name,
        COUNT(DISTINCT l.id) AS lecture_count
      FROM courses c
      LEFT JOIN users u ON u.id = c.created_by
      LEFT JOIN lectures l ON l.course_id = c.id
      WHERE c.is_deleted = FALSE
        AND c.id NOT IN (
          SELECT course_id FROM enrollments WHERE user_id = ? AND status = 'approved'
        )
      GROUP BY c.id
      ORDER BY c.created_at DESC
      LIMIT 6
      `,
      [userId]
    );

    const totalEnrolled = assignedCourses.length;
    const totalLessons = assignedCourses.reduce((sum, c) => sum + Number(c.total_lessons || 0), 0);
    const completedLessons = assignedCourses.reduce((sum, c) => sum + Number(c.completed_lessons || 0), 0);
    const overallProgress = totalLessons > 0 ? Number(((completedLessons / totalLessons) * 100).toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalEnrolled,
          totalLessons,
          completedLessons,
          overallProgress,
          totalWatchHours,
          unreadNotifications: Number(notificationRows[0]?.unread_count || 0),
        },
        enrolledCourses: assignedCourses,
        recentCourses: assignedCourses.slice(0, 3),
        pendingAssignmentsList: pendingAssignmentList,
        recommendedCourses,
      },
    });
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard data',
    });
  }
};

// @desc    Get admin dashboard data
// @route   GET /api/dashboard/admin
// @access  Private/Admin
exports.getAdminDashboard = async (req, res) => {
  try {
    const [userCount] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const [courseCount] = await pool.query('SELECT COUNT(*) as count FROM courses WHERE is_deleted = FALSE');
    const [videoCount] = await pool.query('SELECT COUNT(*) as count FROM lectures');
    const [completedLessonsCount] = await pool.query('SELECT COUNT(*) as count FROM lecture_progress WHERE completed = TRUE');

    const [recentCourses] = await pool.query(
      `
      SELECT
        c.*,
        u.name as instructor_name,
        COUNT(DISTINCT e.id) as enrollment_count,
        COUNT(DISTINCT l.id) as lecture_count
      FROM courses c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN enrollments e ON c.id = e.course_id AND e.status = 'approved'
      LEFT JOIN lectures l ON c.id = l.course_id
      WHERE c.is_deleted = FALSE
      GROUP BY c.id
      ORDER BY c.created_at DESC
      LIMIT 5
      `
    );

    const [watchTimeByStudent] = await pool.query(
      `
      SELECT
        u.id,
        u.name,
        u.email,
        ROUND(COALESCE(SUM(lp.watched_seconds), 0) / 3600, 2) AS watch_hours
      FROM users u
      LEFT JOIN lecture_progress lp ON lp.user_id = u.id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY watch_hours DESC
      `
    );

    const [assignmentStatusRows] = await pool.query(
      `
      SELECT
        u.id,
        u.name,
        u.email,
        COUNT(DISTINCT a.id) AS assigned_count,
        COUNT(DISTINCT s.id) AS completed_count
      FROM users u
      LEFT JOIN enrollments e ON e.user_id = u.id AND e.status = 'approved'
      LEFT JOIN topics t ON t.course_id = e.course_id
      LEFT JOIN assignments a ON a.subtopic_id = t.id
      LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.user_id = u.id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY completed_count DESC, assigned_count DESC
      `
    );

    const assignmentStatus = assignmentStatusRows.map((row) => {
      const assigned = Number(row.assigned_count || 0);
      const completed = Number(row.completed_count || 0);
      return {
        ...row,
        assigned_count: assigned,
        completed_count: completed,
        completion_rate: assigned > 0 ? Number(((completed / assigned) * 100).toFixed(2)) : 0,
        status: assigned > 0 && completed >= assigned ? 'completed' : 'pending',
      };
    });

    const [enquiries] = await pool.query(
      `
      SELECT
        e.id,
        e.message,
        e.admin_response,
        e.created_at,
        u.name AS student_name,
        c.title AS course_title
      FROM course_enquiries e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.created_at DESC
      LIMIT 10
      `
    );

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers: Number(userCount[0].count || 0),
          totalCourses: Number(courseCount[0].count || 0),
          totalVideos: Number(videoCount[0].count || 0),
          totalCompletedLessons: Number(completedLessonsCount[0].count || 0),
        },
        recentCourses,
        assignmentStatus,
        watchTimeByStudent,
        recentEnquiries: enquiries,
      },
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard data',
    });
  }
};
