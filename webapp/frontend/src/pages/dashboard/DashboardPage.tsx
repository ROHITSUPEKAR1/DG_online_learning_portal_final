'use client';

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, Clock, TrendingUp, Trophy, Search, SlidersHorizontal } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { DashboardCharts } from '@/components/DashboardCharts';
import { CourseCard } from '@/components/CourseCard';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/services/api';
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
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8">
      {/* Stats Components - LMS Context */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Enrolled Courses"
          value={data?.stats.totalEnrolled || 0}
          icon={BookOpen}
          gradient="from-blue-500 to-blue-600"
        />
        <StatsCard
          title="Active Watch Hours"
          value={`${(data?.stats.totalWatchHours || 0).toFixed(1)}h`}
          icon={Clock}
          gradient="from-pink-500 to-rose-500"
        />
        <StatsCard
          title="Certificates Earned"
          value={data?.stats.completedLessons ? Math.floor(data.stats.completedLessons / 10) : 0} // Mock calc for certificates
          icon={Trophy}
          gradient="from-violet-500 to-purple-500"
        />
        <StatsCard
          title="Avg. Quiz Score"
          value={`${data?.stats.overallProgress || 0}%`}
          icon={TrendingUp}
          gradient="from-amber-500 to-orange-500"
        />
      </div>

      {/* Charts Section */}
      <DashboardCharts />

      {/* Recent Activity / My Learning Path */}
      <section className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-bold text-white">My Learning Path</h2>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 bg-white/5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Sort: Recently Accessed
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-white/5 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4">Course Name</th>
                <th className="px-6 py-4">Instructor</th>
                <th className="px-6 py-4">Last Accessed</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.enrolledCourses.map((course) => (
                <tr key={course.course_id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {course.title?.charAt(0) || 'C'}
                      </div>
                      <span className="text-sm font-medium text-white">{course.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    {course.instructor_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    {new Date().toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      In Progress
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                    <Link to={`/learn/${course.course_id}`} className="text-primary hover:text-white transition-colors text-sm font-medium">Continue</Link>
                  </td>
                </tr>
              ))}
              {/* Mock Rows if empty */}
              {(!data?.enrolledCourses || data.enrolledCourses.length === 0) && (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400">
                          <span>R</span>
                        </div>
                        <span className="text-sm font-medium text-white">ReactJS Advanced Patterns</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">Esther Howard</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">Today</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">In Progress</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                      <span className="text-primary cursor-pointer hover:text-white text-sm">Continue</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
