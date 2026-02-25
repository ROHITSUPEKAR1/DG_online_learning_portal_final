'use client';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourseCard } from '@/components/CourseCard';
import api from '@/services/api';

interface Course {
  course_id: number;
  title: string;
  description?: string;
  thumbnail?: string;
  instructor_name?: string;
  progress?: number;
  completed_lessons?: number;
  total_lessons?: number;
}

export default function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      navigate('/auth/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'student') {
      navigate('/admin');
      return;
    }

    const fetchAssignedCourses = async () => {
      try {
        const res = await api.get('/dashboard/student');
        if (res.data.success) {
          setCourses(res.data.data?.enrolledCourses || []);
        }
      } catch (error: any) {
        if (error?.response?.status === 401) {
          navigate('/auth/login');
          return;
        }
        console.error('Error fetching assigned courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedCourses();
  }, [navigate]);



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">My Assigned Courses</h1>
      </div>

      {loading && <div className="text-center text-gray-400 py-20">Loading courses...</div>}

      {!loading && courses.length === 0 && (
        <div className="text-center py-20 text-gray-400">No assigned courses found.</div>
      )}

      {!loading && courses.length > 0 && (
        <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <div key={course.course_id} className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl opacity-50 group-hover:opacity-100 transition duration-500 blur"></div>
              <div className="relative h-full">
                <CourseCard
                  id={course.course_id}
                  title={course.title}
                  description={course.description}
                  thumbnail={course.thumbnail}
                  instructor_name={course.instructor_name}
                  progress={Number(course.progress || 0)}
                  completed_lessons={Number(course.completed_lessons || 0)}
                  total_lessons={Number(course.total_lessons || 0)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
