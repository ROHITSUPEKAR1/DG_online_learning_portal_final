'use client';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourseCard } from '@/components/CourseCard';
import { Input } from '@/components/ui/Input';
import { Search } from 'lucide-react';
import api from '@/lib/api';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';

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
  const [search, setSearch] = useState('');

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

  const filteredCourses = useMemo(() => {
    return courses.filter((course) =>
      course.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [courses, search]);

  return (
    <div className="flex h-screen navy-gradient">
      <Sidebar role="student" />
      <div className="flex-1 flex flex-col lg:ml-64">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h1 className="text-3xl font-bold text-white">My Assigned Courses</h1>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search assigned courses..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading && <div className="text-center text-gray-400 py-20">Loading courses...</div>}

            {!loading && filteredCourses.length === 0 && (
              <div className="text-center py-20 text-gray-400">No assigned courses found.</div>
            )}

            {!loading && filteredCourses.length > 0 && (
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.course_id}
                    id={course.course_id}
                    title={course.title}
                    description={course.description}
                    thumbnail={course.thumbnail}
                    instructor_name={course.instructor_name}
                    progress={Number(course.progress || 0)}
                    completed_lessons={Number(course.completed_lessons || 0)}
                    total_lessons={Number(course.total_lessons || 0)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
