-- Seed for closed LMS
-- Password for all: admin123

INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@example.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'admin'),
('John Doe', 'john@example.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'student'),
('Jane Smith', 'jane@example.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'student');

INSERT INTO courses (title, description, thumbnail, created_by) VALUES
('Complete Web Development Bootcamp', 'Learn full-stack web development.', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800', 1),
('Python Programming Masterclass', 'Master Python from basics to projects.', 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800', 1),
('Data Science with Python', 'Data analysis and machine learning workflow.', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800', 1);

INSERT INTO topics (course_id, name, description) VALUES
(1, 'Web Basics', 'Foundations of the web platform'),
(1, 'Frontend Development', 'HTML, CSS, JavaScript'),
(2, 'Python Fundamentals', 'Syntax and flow control'),
(3, 'Data Analysis', 'Data cleaning and exploration');

INSERT INTO lectures (course_id, topic_id, title, video_url, duration) VALUES
(1, 1, 'Introduction to Web Development', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 596),
(1, 1, 'How the Internet Works', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', 653),
(1, 2, 'HTML Fundamentals', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 180),
(2, 3, 'Python Setup and Tooling', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 280),
(3, 4, 'NumPy and Pandas Essentials', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', 208);

INSERT INTO enrollments (user_id, course_id, assigned_by_admin_id, status, progress, completed_lessons, total_lessons) VALUES
(2, 1, 1, 'approved', 66.67, 2, 3),
(2, 2, 1, 'approved', 0.00, 0, 1),
(3, 3, 1, 'approved', 0.00, 0, 1);

INSERT INTO lecture_progress (user_id, lecture_id, watched_seconds, last_position, completed, completed_at) VALUES
(2, 1, 596, 596, TRUE, NOW()),
(2, 2, 500, 500, TRUE, NOW()),
(2, 3, 40, 40, FALSE, NULL);

INSERT INTO assignments (subtopic_id, title, description, due_date, max_score, created_by) VALUES
(1, 'Build a Static Landing Page', 'Create a responsive landing page.', DATE_ADD(NOW(), INTERVAL 7 DAY), 100, 1),
(3, 'Python CLI Utility', 'Write a CLI app for task management.', DATE_ADD(NOW(), INTERVAL 6 DAY), 100, 1);

INSERT INTO assignment_submissions (assignment_id, user_id, submission_text, submission_url, status, score, submitted_at) VALUES
(1, 2, 'Implemented semantic sections and responsive layout.', 'https://github.com/john-doe/landing-page-assignment', 'submitted', NULL, NOW());

INSERT INTO notifications (user_id, title, message, is_read) VALUES
(2, 'New course assigned', 'You have been assigned a new course: Python Programming Masterclass', FALSE),
(2, 'New assignment added', 'A new assignment is available in your assigned course.', FALSE),
(3, 'Welcome', 'Your account has been created by admin.', FALSE);

INSERT INTO course_enquiries (user_id, course_id, message) VALUES
(2, 3, 'Can I get enrolled in Data Science with Python?');
