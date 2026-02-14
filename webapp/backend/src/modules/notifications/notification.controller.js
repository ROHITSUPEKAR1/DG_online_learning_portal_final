const { pool } = require('../../config/db');

exports.getMyNotifications = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, title, message, is_read, created_at
      FROM notifications
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
      `,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notifications',
    });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    await pool.query(
      `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = ? AND user_id = ?
      `,
      [notificationId, req.user.id]
    );

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating notification',
    });
  }
};
