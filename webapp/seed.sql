-- Production-style curriculum seed (replaces previous dummy dataset)
-- Password for all accounts below: admin123

SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM course_enquiries;
DELETE FROM notifications;
DELETE FROM assignment_submissions;
DELETE FROM assignments;
DELETE FROM lecture_progress;
DELETE FROM enrollments;
DELETE FROM lectures;
DELETE FROM topics;
DELETE FROM courses;
DELETE FROM users;
SET FOREIGN_KEY_CHECKS = 1;

ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE courses AUTO_INCREMENT = 1;
ALTER TABLE topics AUTO_INCREMENT = 1;
ALTER TABLE lectures AUTO_INCREMENT = 1;
ALTER TABLE enrollments AUTO_INCREMENT = 1;
ALTER TABLE lecture_progress AUTO_INCREMENT = 1;
ALTER TABLE assignments AUTO_INCREMENT = 1;
ALTER TABLE assignment_submissions AUTO_INCREMENT = 1;
ALTER TABLE notifications AUTO_INCREMENT = 1;
ALTER TABLE course_enquiries AUTO_INCREMENT = 1;

INSERT INTO users (name, email, password, role) VALUES
('Platform Admin', 'admin@learnhub.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'admin'),
('Aarav Sharma', 'aarav@learnhub.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'student'),
('Nisha Verma', 'nisha@learnhub.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'student'),
('Rohan Patel', 'rohan@learnhub.com', '$2b$10$9.tTA56o7H56AePBdV5z1euhflDudve3NfVWy6YyYWA.jFnyIOnlq', 'student');

INSERT INTO courses (title, description, thumbnail, created_by, is_deleted) VALUES
('Full Stack Development', 'Complete roadmap from frontend to backend with databases, authentication, and deployment.', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200', 1, FALSE),
('Generative AI Engineering', 'Build modern GenAI apps with LLMs, RAG pipelines, prompt engineering, and deployment.', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200', 1, FALSE),
('Data Science and Machine Learning', 'Practical data science using Python, SQL, EDA, ML models, and real business case studies.', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200', 1, FALSE),
('Complete Coding Course', 'Programming fundamentals, DSA, problem solving, and interview preparation in one track.', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200', 1, FALSE);

INSERT INTO topics (course_id, name, description) VALUES
-- Full Stack Development
(1, 'Frontend Foundations', 'HTML, CSS, responsive design, and modern JavaScript basics.'),
(1, 'React and State Management', 'React components, hooks, routing, forms, and app architecture.'),
(1, 'Backend APIs with Node.js', 'Express, REST APIs, auth, middleware, and validation.'),
(1, 'Databases and Deployment', 'SQL, ORM basics, production deployment, and monitoring.'),

-- Generative AI Engineering
(2, 'LLM Fundamentals', 'Transformers, tokenization, embeddings, and model behavior basics.'),
(2, 'Prompt Engineering', 'Prompt patterns, role prompting, chain-of-thought style prompting, and guardrails.'),
(2, 'RAG and Vector Databases', 'Document chunking, embeddings, retrieval pipelines, and evaluation.'),
(2, 'GenAI App Deployment', 'Serving LLM apps, caching, observability, and cost optimization.'),

-- Data Science and Machine Learning
(3, 'Python and SQL for Data', 'Pandas, NumPy, SQL queries, and data extraction workflow.'),
(3, 'EDA and Visualization', 'Data cleaning, statistics, feature insights, and storytelling.'),
(3, 'Machine Learning Pipeline', 'Model training, validation, tuning, and performance metrics.'),
(3, 'Model Deployment Basics', 'Packaging, APIs for ML models, monitoring, and drift awareness.'),

-- Complete Coding Course
(4, 'Programming Fundamentals', 'Variables, loops, functions, recursion, and complexity basics.'),
(4, 'Data Structures', 'Arrays, linked lists, stacks, queues, hash maps, and trees.'),
(4, 'Algorithms and Problem Solving', 'Sorting, searching, greedy, DP, and graph basics.'),
(4, 'Interview Preparation', 'Patterns, mock interviews, communication, and revision strategy.');

INSERT INTO lectures (course_id, topic_id, title, video_url, duration) VALUES
-- Full Stack Development
(1, 1, 'HTML5 and Semantic Structure', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 596),
(1, 1, 'CSS Flexbox and Grid Masterclass', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', 653),
(1, 2, 'React Components and Props', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 220),
(1, 2, 'React Hooks and State Patterns', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', 888),
(1, 3, 'Node.js Express REST API', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', 734),
(1, 3, 'JWT Authentication End to End', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 240),
(1, 4, 'MySQL Schema Design for Apps', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 280),
(1, 4, 'Deployment and Production Checklist', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', 238),

-- Generative AI Engineering
(2, 5, 'Transformer Architecture Explained', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 210),
(2, 5, 'Embeddings and Context Windows', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', 186),
(2, 6, 'Prompt Engineering for Reliable Output', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 180),
(2, 6, 'Structured Output and Guardrails', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4', 167),
(2, 7, 'RAG Pipeline from Scratch', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', 208),
(2, 7, 'Vector DB Retrieval Optimization', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 240),
(2, 8, 'Deploying LLM Apps Securely', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', 734),
(2, 8, 'Observability and Cost Controls', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', 238),

-- Data Science and Machine Learning
(3, 9, 'Pandas and NumPy in Practice', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 596),
(3, 9, 'SQL for Data Analysts', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', 653),
(3, 10, 'Exploratory Data Analysis Workflow', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 210),
(3, 10, 'Visualization Best Practices', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 220),
(3, 11, 'Model Training and Validation', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', 888),
(3, 11, 'Hyperparameter Tuning', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', 186),
(3, 12, 'Serving ML Models with APIs', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', 734),
(3, 12, 'Model Monitoring and Drift', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 280),

-- Complete Coding Course
(4, 13, 'Programming Basics and Logic Building', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 180),
(4, 13, 'Functions, Recursion, and Debugging', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 210),
(4, 14, 'Arrays, Strings, and Hashing', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 220),
(4, 14, 'Stacks, Queues, and Trees', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 240),
(4, 15, 'Sorting, Searching, and Greedy', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 280),
(4, 15, 'Dynamic Programming Fundamentals', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', 888),
(4, 16, 'Interview Problem Solving Patterns', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', 734),
(4, 16, 'Mock Interview Walkthrough', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', 238);

INSERT INTO enrollments (user_id, course_id, assigned_by_admin_id, status, progress, completed_lessons, total_lessons) VALUES
(2, 1, 1, 'approved', 0.00, 0, 8),
(2, 2, 1, 'approved', 0.00, 0, 8),
(3, 3, 1, 'approved', 0.00, 0, 8),
(3, 4, 1, 'approved', 0.00, 0, 8),
(4, 1, 1, 'approved', 0.00, 0, 8),
(4, 4, 1, 'approved', 0.00, 0, 8);

INSERT INTO assignments (subtopic_id, title, description, due_date, max_score, created_by) VALUES
(2, 'Build Responsive Portfolio in React', 'Create a responsive portfolio app with routing, reusable components, and form handling.', DATE_ADD(NOW(), INTERVAL 7 DAY), 100, 1),
(7, 'Build RAG Q&A Bot', 'Implement a retrieval augmented generation pipeline with chunking, embeddings, and answer grounding.', DATE_ADD(NOW(), INTERVAL 10 DAY), 100, 1),
(11, 'ML Model Evaluation Report', 'Train at least two models, compare metrics, and submit a concise evaluation report.', DATE_ADD(NOW(), INTERVAL 8 DAY), 100, 1),
(15, 'DSA Problem Set Submission', 'Solve 20 curated DSA problems and provide complexity analysis for each.', DATE_ADD(NOW(), INTERVAL 6 DAY), 100, 1);

INSERT INTO notifications (user_id, title, message, is_read) VALUES
(2, 'Welcome to LearnHub', 'Your account is active. Start with Full Stack Development.', FALSE),
(2, 'Course Assigned', 'You have been assigned Generative AI Engineering.', FALSE),
(3, 'Course Assigned', 'You have been assigned Data Science and Machine Learning.', FALSE),
(4, 'Course Assigned', 'You have been assigned Complete Coding Course.', FALSE);

INSERT INTO course_enquiries (user_id, course_id, message) VALUES
(2, 3, 'Can I also get assigned to the Data Science course next month?'),
(3, 2, 'Please share the recommended prerequisites for the Gen AI course.');
