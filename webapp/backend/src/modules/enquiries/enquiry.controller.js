const { pool } = require('../../config/db');
const { createNotification } = require('../notifications/notification.service');

exports.createEnquiry = async (req, res) => {
  try {
    const { course_id, message } = req.body;

    if (!course_id || !message) {
      return res.status(400).json({
        success: false,
        message: 'course_id and message are required',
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
      INSERT INTO course_enquiries (user_id, course_id, message)
      VALUES (?, ?, ?)
      `,
      [req.user.id, course_id, message]
    );

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully',
    });
  } catch (error) {
    console.error('Create enquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting enquiry',
    });
  }
};

exports.getEnquiriesForAdmin = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        e.id,
        e.message,
        e.admin_response,
        e.created_at,
        e.responded_at,
        u.id AS student_id,
        u.name AS student_name,
        u.email AS student_email,
        c.id AS course_id,
        c.title AS course_title,
        a.name AS responded_by_name
      FROM course_enquiries e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      LEFT JOIN users a ON a.id = e.responded_by
      ORDER BY e.created_at DESC
      `
    );

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error('Get enquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching enquiries',
    });
  }
};

exports.respondToEnquiry = async (req, res) => {
  try {
    const enquiryId = Number(req.params.id);
    const { response } = req.body;

    if (!response) {
      return res.status(400).json({
        success: false,
        message: 'response is required',
      });
    }

    const [enquiries] = await pool.query(
      'SELECT id, user_id FROM course_enquiries WHERE id = ?',
      [enquiryId]
    );
    if (!enquiries.length) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found',
      });
    }

    await pool.query(
      `
      UPDATE course_enquiries
      SET admin_response = ?, responded_by = ?, responded_at = NOW()
      WHERE id = ?
      `,
      [response, req.user.id, enquiryId]
    );

    await createNotification({
      userId: enquiries[0].user_id,
      title: 'Enquiry response received',
      message: response,
    });

    res.status(200).json({
      success: true,
      message: 'Response sent successfully',
    });
  } catch (error) {
    console.error('Respond enquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error responding enquiry',
    });
  }
};
