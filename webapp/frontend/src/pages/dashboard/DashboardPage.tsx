'use client';

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, Clock, TrendingUp, Trophy } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { StatsCard } from '@/components/StatsCard';
import { CourseCard } from '@/components/CourseCard';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';

interface DashboardData {
  stats: {
    totalEnrolled: number;
    totalLessons: number;
    completedLessons: number;
    overallProgress: number;
    totalWatchHours: number;
    unreadNotifications: number;
  };
  enrolledCourses: any[];
  recentCourses: any[];
  pendingAssignmentsList: Array<{
    id: number;
    title: string;
    due_date?: string | null;
    topic_name: string;
    course_title: string;
  }>;
  recommendedCourses: any[];
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [enquiryText, setEnquiryText] = useState<Record<number, string>>({});
  const [submittingEnquiry, setSubmittingEnquiry] = useState<number | null>(null);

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

    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      const dashboardRes = await api.get('/dashboard/student');
      if (dashboardRes.data.success) {
        setData(dashboardRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitEnquiry = async (courseId: number) => {
    const message = (enquiryText[courseId] || '').trim();
    if (!message) return;

    try {
      setSubmittingEnquiry(courseId);
      await api.post('/enquiries', { course_id: courseId, message });
      setEnquiryText((prev) => ({ ...prev, [courseId]: '' }));
      await fetchDashboardData();
    } catch (error) {
      console.error('Error sending enquiry:', error);
    } finally {
      setSubmittingEnquiry(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center navy-gradient">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen navy-gradient">
      <Sidebar role="student" />

      <div className="flex-1 flex flex-col lg:ml-64">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user?.name}!</h1>
              <p className="text-gray-400">Your assigned courses and learning progress</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Assigned Courses"
                value={data?.stats.totalEnrolled || 0}
                icon={BookOpen}
                gradient="from-blue-500 to-blue-600"
              />
              <StatsCard
                title="Total Lessons"
                value={data?.stats.totalLessons || 0}
                icon={Clock}
                gradient="from-blue-500 to-blue-700"
              />
              <StatsCard
                title="Completed Lessons"
                value={data?.stats.completedLessons || 0}
                icon={Trophy}
                gradient="from-blue-600 to-blue-800"
              />
              <StatsCard
                title="Overall Progress"
                value={`${data?.stats.overallProgress || 0}%`}
                icon={TrendingUp}
                gradient="from-blue-400 to-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="glass-effect rounded-2xl p-6 border border-navy-700">
                <p className="text-sm text-gray-400 mb-2">Total Watch Time</p>
                <p className="text-3xl font-bold text-white">{data?.stats.totalWatchHours || 0} hrs</p>
              </div>
              <div className="glass-effect rounded-2xl p-6 border border-navy-700">
                <div className="flex items-center gap-2 mb-2">
                  <Bell className="h-5 w-5 text-blue-400" />
                  <p className="text-sm text-gray-400">Unread Notifications</p>
                </div>
                <p className="text-3xl font-bold text-white">{data?.stats.unreadNotifications || 0}</p>
                <Link to="/notifications" className="text-xs text-blue-400 hover:text-blue-300">View notifications</Link>
              </div>
            </div>

            {data?.pendingAssignmentsList && data.pendingAssignmentsList.length > 0 && (
              <div className="glass-effect rounded-2xl p-6 border border-navy-700 mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Pending Assignments</h3>
                <div className="space-y-3">
                  {data.pendingAssignmentsList.map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-3 rounded-xl bg-navy-800/70">
                      <div>
                        <p className="text-white font-medium">{assignment.title}</p>
                        <p className="text-sm text-gray-400">{assignment.course_title} | {assignment.topic_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Due</p>
                        <p className="text-sm text-white">
                          {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : 'No deadline'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data?.enrolledCourses && data.enrolledCourses.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold text-white mb-4">My Courses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.enrolledCourses.map((course) => (
                    <CourseCard
                      key={course.course_id}
                      id={course.course_id}
                      title={course.title}
                      description={course.description}
                      thumbnail={course.thumbnail}
                      instructor_name={course.instructor_name}
                      progress={parseFloat(course.progress)}
                      completed_lessons={course.completed_lessons}
                      total_lessons={course.total_lessons}
                    />
                  ))}
                </div>
              </section>
            )}

            {data?.recommendedCourses && data.recommendedCourses.length > 0 && (
              <section className="mt-10">
                <h2 className="text-2xl font-semibold text-white mb-4">Recommended Courses</h2>
                <div className="space-y-4">
                  {data.recommendedCourses.map((course: any) => (
                    <div key={course.id} className="glass-effect rounded-2xl p-5 border border-navy-700">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                        <div className="lg:col-span-2">
                          <p className="text-lg font-semibold text-white">{course.title}</p>
                          <p className="text-sm text-gray-400 mt-1">{course.description}</p>
                          <p className="text-xs text-blue-400 mt-2">By {course.instructor_name}</p>
                        </div>
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            placeholder="Write enquiry message"
                            className="w-full px-3 py-2 border-2 border-navy-700 bg-navy-900/50 text-white rounded-xl"
                            value={enquiryText[course.id] || ''}
                            onChange={(e) =>
                              setEnquiryText((prev) => ({ ...prev, [course.id]: e.target.value }))
                            }
                          />
                          <Button
                            className="w-full"
                            onClick={() => submitEnquiry(course.id)}
                            disabled={submittingEnquiry === course.id}
                          >
                            {submittingEnquiry === course.id ? 'Sending...' : 'Send Enquiry'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
