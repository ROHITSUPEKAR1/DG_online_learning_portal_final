const fs = require('fs');
const path = require('path');
const { pool } = require('../../config/db');

const removeVideoIfLocal = (videoUrl) => {
  if (!videoUrl || !videoUrl.startsWith('/uploads/videos/')) {
    return;
  }
  const filePath = path.join(__dirname, '..', '..', '..', videoUrl);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const recalculateEnrollmentProgress = async (userId, courseId) => {
  const [completedCount] = await pool.query(
    `
    SELECT COUNT(*) as count
    FROM lecture_progress
    WHERE user_id = ?
      AND lecture_id IN (SELECT id FROM lectures WHERE course_id = ?)
      AND completed = TRUE
    `,
    [userId, courseId]
  );

  const [totalCount] = await pool.query('SELECT COUNT(*) as count FROM lectures WHERE course_id = ?', [courseId]);

  const completed = Number(completedCount[0].count || 0);
  const total = Number(totalCount[0].count || 0);
  const progressPercentage = total > 0 ? Number(((completed / total) * 100).toFixed(2)) : 0;

  await pool.query(
    `
    UPDATE enrollments
    SET completed_lessons = ?, total_lessons = ?, progress = ?
    WHERE user_id = ? AND course_id = ?
    `,
    [completed, total, progressPercentage, userId, courseId]
  );

  return { completed, total, progress: progressPercentage };
};

exports.listVideos = async (req, res) => {
  try {
    const { q = '', course_id, topic_id } = req.query;

    let query = `
      SELECT
        l.id,
        l.title,
        l.video_url,
        l.duration,
        l.created_at,
        l.course_id,
        c.title AS course_title,
        l.topic_id,
        t.name AS topic_name
      FROM lectures l
      JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      WHERE l.title LIKE ?
        AND c.is_deleted = FALSE
    `;

    const values = [`%${q}%`];

    if (course_id) {
      query += ' AND l.course_id = ?';
      values.push(course_id);
    }

    if (topic_id) {
      query += ' AND l.topic_id = ?';
      values.push(topic_id);
    }

    query += ' ORDER BY l.created_at DESC';

    const [videos] = await pool.query(query, values);

    res.status(200).json({
      success: true,
      data: videos,
    });
  } catch (error) {
    console.error('List videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching videos',
    });
  }
};

exports.getCourseLectures = async (req, res) => {
  try {
    const courseId = req.params.courseId;

    const [lectures] = await pool.query(
      `
      SELECT l.*, t.name AS topic_name
      FROM lectures l
      LEFT JOIN topics t ON t.id = l.topic_id
      WHERE l.course_id = ?
      ORDER BY l.created_at ASC, l.id ASC
      `,
      [courseId]
    );

    res.status(200).json({
      success: true,
      count: lectures.length,
      data: lectures,
    });
  } catch (error) {
    console.error('Get lectures error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching lectures',
    });
  }
};

exports.createLecture = async (req, res) => {
  try {
    const { course_id, topic_id, title, video_url, duration } = req.body;

    if (!course_id || !title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide course_id and title',
      });
    }

    const [courses] = await pool.query('SELECT id FROM courses WHERE id = ? AND is_deleted = FALSE', [course_id]);

    if (!courses.length) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const [result] = await pool.query(
      `
      INSERT INTO lectures (course_id, topic_id, title, video_url, duration)
      VALUES (?, ?, ?, ?, ?)
      `,
      [course_id, topic_id || null, title, video_url || null, duration || 0]
    );

    await pool.query(
      `
      UPDATE enrollments
      SET total_lessons = (SELECT COUNT(*) FROM lectures WHERE course_id = ?)
      WHERE course_id = ?
      `,
      [course_id, course_id]
    );

    const [lectures] = await pool.query('SELECT * FROM lectures WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Lecture created successfully',
      data: lectures[0],
    });
  } catch (error) {
    console.error('Create lecture error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error creating lecture',
    });
  }
};

exports.uploadLectureVideo = async (req, res) => {
  try {
    const { course_id, topic_id, title, duration } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'MP4 video file is required',
      });
    }

    if (!course_id || !topic_id || !title) {
      removeVideoIfLocal(`/uploads/videos/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'course_id, topic_id and title are required',
      });
    }

    const [topics] = await pool.query('SELECT id, course_id FROM topics WHERE id = ?', [topic_id]);

    if (!topics.length || Number(topics[0].course_id) !== Number(course_id)) {
      removeVideoIfLocal(`/uploads/videos/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Topic is invalid for the selected course',
      });
    }

    const videoPath = `/uploads/videos/${req.file.filename}`;
    const [result] = await pool.query(
      `
      INSERT INTO lectures (course_id, topic_id, title, video_url, duration)
      VALUES (?, ?, ?, ?, ?)
      `,
      [course_id, topic_id, title, videoPath, duration || 0]
    );

    await pool.query(
      `
      UPDATE enrollments
      SET total_lessons = (SELECT COUNT(*) FROM lectures WHERE course_id = ?)
      WHERE course_id = ?
      `,
      [course_id, course_id]
    );

    const [rows] = await pool.query(
      `
      SELECT l.*, c.title AS course_title, t.name AS topic_name
      FROM lectures l
      JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      WHERE l.id = ?
      `,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      data: rows[0],
    });
  } catch (error) {
    if (req.file) {
      removeVideoIfLocal(`/uploads/videos/${req.file.filename}`);
    }
    console.error('Upload lecture video error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error uploading video',
    });
  }
};

exports.updateLecture = async (req, res) => {
  try {
    const lectureId = Number(req.params.id);
    const { title, topic_id, duration } = req.body;

    const [lectures] = await pool.query('SELECT * FROM lectures WHERE id = ?', [lectureId]);

    if (!lectures.length) {
      return res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
    }

    const current = lectures[0];
    const nextTopic = topic_id !== undefined ? topic_id : current.topic_id;

    if (nextTopic) {
      const [topics] = await pool.query('SELECT id, course_id FROM topics WHERE id = ?', [nextTopic]);
      if (!topics.length || Number(topics[0].course_id) !== Number(current.course_id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid topic for this course',
        });
      }
    }

    await pool.query(
      `
      UPDATE lectures
      SET title = ?, topic_id = ?, duration = ?
      WHERE id = ?
      `,
      [title ?? current.title, nextTopic || null, duration ?? current.duration, lectureId]
    );

    const [updatedLectures] = await pool.query(
      `
      SELECT l.*, c.title AS course_title, t.name AS topic_name
      FROM lectures l
      JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      WHERE l.id = ?
      `,
      [lectureId]
    );

    return res.status(200).json({
      success: true,
      message: 'Lecture updated successfully',
      data: updatedLectures[0],
    });
  } catch (error) {
    console.error('Update lecture error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating lecture',
    });
  }
};

exports.deleteLecture = async (req, res) => {
  try {
    const lectureId = Number(req.params.id);

    const [lectures] = await pool.query('SELECT * FROM lectures WHERE id = ?', [lectureId]);

    if (!lectures.length) {
      return res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
    }

    const { course_id: courseId, video_url: videoUrl } = lectures[0];

    await pool.query('DELETE FROM lectures WHERE id = ?', [lectureId]);
    removeVideoIfLocal(videoUrl);

    await pool.query(
      `
      UPDATE enrollments
      SET total_lessons = (SELECT COUNT(*) FROM lectures WHERE course_id = ?)
      WHERE course_id = ?
      `,
      [courseId, courseId]
    );

    return res.status(200).json({
      success: true,
      message: 'Lecture deleted successfully',
    });
  } catch (error) {
    console.error('Delete lecture error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting lecture',
    });
  }
};

exports.updateLectureProgress = async (req, res) => {
  try {
    const lectureId = Number(req.params.id);
    const userId = req.user.id;
    const watchedSeconds = Math.max(0, Number(req.body.watched_seconds || 0));
    const lastPosition = Math.max(0, Number(req.body.last_position || 0));
    const reportedDuration = Math.max(0, Number(req.body.duration || 0));

    const [lectures] = await pool.query('SELECT id, course_id, duration FROM lectures WHERE id = ?', [lectureId]);

    if (!lectures.length) {
      return res.status(404).json({
        success: false,
        message: 'Lecture not found',
      });
    }

    const lecture = lectures[0];

    const [enrollments] = await pool.query(
      `
      SELECT id
      FROM enrollments
      WHERE user_id = ? AND course_id = ? AND status = 'approved'
      LIMIT 1
      `,
      [userId, lecture.course_id]
    );

    if (!enrollments.length) {
      return res.status(400).json({
        success: false,
        message: 'Not enrolled in this course',
      });
    }

    const effectiveDuration = Math.max(Number(lecture.duration || 0), reportedDuration);
    const requiredSeconds = Math.ceil(effectiveDuration * 0.7);
    const completed = requiredSeconds > 0 && watchedSeconds >= requiredSeconds;

    if (reportedDuration > 0 && Number(lecture.duration || 0) < reportedDuration) {
      await pool.query('UPDATE lectures SET duration = ? WHERE id = ?', [reportedDuration, lectureId]);
    }

    await pool.query(
      `
      INSERT INTO lecture_progress (user_id, lecture_id, completed, watched_seconds, last_position, completed_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        watched_seconds = GREATEST(COALESCE(watched_seconds, 0), VALUES(watched_seconds)),
        last_position = VALUES(last_position),
        completed = CASE
          WHEN COALESCE(completed, FALSE) = TRUE THEN TRUE
          ELSE VALUES(completed)
        END,
        completed_at = CASE
          WHEN COALESCE(completed, FALSE) = TRUE THEN completed_at
          WHEN VALUES(completed) = TRUE THEN NOW()
          ELSE completed_at
        END,
        updated_at = NOW()
      `,
      [userId, lectureId, completed, watchedSeconds, lastPosition, completed ? new Date() : null]
    );

    const progress = await recalculateEnrollmentProgress(userId, lecture.course_id);

    return res.status(200).json({
      success: true,
      message: 'Progress saved',
      data: {
        lecture_id: lectureId,
        watched_seconds: watchedSeconds,
        last_position: lastPosition,
        duration: effectiveDuration,
        completion_threshold_seconds: requiredSeconds,
        auto_completed: completed,
        completion_rule: '70_percent_watch_time',
        course_progress: progress,
      },
    });
  } catch (error) {
    console.error('Update lecture progress error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating lecture progress',
    });
  }
};
