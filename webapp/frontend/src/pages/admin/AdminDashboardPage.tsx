'use client';

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Users, PlayCircle, CheckCircle2, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { Course } from '@/types';

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalCourses: number;
    totalVideos: number;
    totalCompletedLessons: number;
  };
  recentCourses: Course[];
  assignmentStatus: Array<{
    id: number;
    name: string;
    email: string;
    assigned_count: number;
    completed_count: number;
    completion_rate: number;
    status: 'completed' | 'pending';
  }>;
  watchTimeByStudent: Array<{
    id: number;
    name: string;
    email: string;
    watch_hours: number;
  }>;
  recentEnquiries: Array<{
    id: number;
    student_name: string;
    course_title: string;
    message: string;
    admin_response?: string | null;
    created_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminDashboardData | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/admin');
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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

  console.log('Rendering Admin Dashboard', { data });

  return (
    <>
      <div className="max-w-[1600px] mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-1">
              Admin Dashboard
            </h1>
            <p className="text-gray-400 text-sm">Overview of platform activity and performance</p>
          </div>
          <Link to="/admin/courses">
            <Button size="lg" className="w-full md:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg shadow-violet-500/25 border-0">
              <BookOpen className="mr-2 h-4 w-4" />
              Manage Courses
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Students"
            value={data?.stats?.totalUsers || 0}
            icon={Users}
            gradient="from-violet-500 to-purple-600"
          />
          <StatsCard
            title="Active Courses"
            value={data?.stats?.totalCourses || 0}
            icon={BookOpen}
            gradient="from-blue-500 to-cyan-500"
          />
          <StatsCard
            title="Content Items"
            value={data?.stats?.totalVideos || 0}
            icon={PlayCircle}
            gradient="from-pink-500 to-rose-500"
          />
          <StatsCard
            title="Lessons Completed"
            value={data?.stats?.totalCompletedLessons || 0}
            icon={CheckCircle2}
            gradient="from-emerald-500 to-teal-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Watch Time Table */}
          {data?.watchTimeByStudent && data.watchTimeByStudent.length > 0 && (
            <Card className="bg-card border-border shadow-lg overflow-hidden">
              <CardHeader className="border-b border-border bg-white/5 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Student Engagement
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-white/5 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Student</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4 text-right">Watch Hours</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.watchTimeByStudent.map((student) => (
                        <tr key={student.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 text-white font-medium">{student.name}</td>
                          <td className="px-6 py-4 text-gray-400">{student.email}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                              {Number(student.watch_hours ?? 0).toFixed(1)} hrs
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assignment Status Table */}
          {data?.assignmentStatus && data.assignmentStatus.length > 0 && (
            <Card className="bg-card border-border shadow-lg overflow-hidden">
              <CardHeader className="border-b border-border bg-white/5 pb-4">
                <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-secondary" />
                  Assignment Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-white/5 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Student</th>
                        <th className="px-6 py-4 text-center">Progress</th>
                        <th className="px-6 py-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.assignmentStatus.map((student) => (
                        <tr key={student.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-white">{student.name}</div>
                            <div className="text-xs text-gray-500">{student.assigned_count} assignments</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-secondary rounded-full"
                                  style={{ width: `${student.completion_rate}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-400">{student.completion_rate}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${student.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                              {student.status === 'completed' ? 'On Track' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Enquiries */}
        {data?.recentEnquiries && data.recentEnquiries.length > 0 && (
          <Card className="bg-card border-border shadow-lg">
            <CardHeader className="border-b border-border bg-white/5 pb-4">
              <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-accent" />
                Recent Enquiries
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.recentEnquiries.map((enquiry) => (
                  <div key={enquiry.id} className="p-4 rounded-xl bg-background/50 border border-border hover:border-accent/50 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-white font-medium group-hover:text-accent transition-colors">{enquiry.student_name}</p>
                      <span className="text-[10px] text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">{new Date(enquiry.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-primary mb-2">{enquiry.course_title}</p>
                    <p className="text-sm text-gray-300 line-clamp-2 mb-3">"{enquiry.message}"</p>
                    <div className="flex justify-end">
                      <span className={`text-[10px] font-medium ${enquiry.admin_response ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {enquiry.admin_response ? '✓ Responded' : '• Pending Response'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Courses Table */}
        {data?.recentCourses && data.recentCourses.length > 0 && (
          <Card className="bg-card border-border shadow-lg overflow-hidden">
            <CardHeader className="border-b border-border bg-white/5 pb-4">
              <CardTitle className="text-lg font-medium text-white">Recent Courses</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/5 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      <th className="px-6 py-4">Course Name</th>
                      <th className="px-6 py-4">Instructor</th>
                      <th className="px-6 py-4 text-center">Lectures</th>
                      <th className="px-6 py-4 text-center">Enrollments</th>
                      <th className="px-6 py-4 text-right">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.recentCourses.map((course) => (
                      <tr key={course.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium text-white">{course.title}</td>
                        <td className="px-6 py-4 text-gray-400">{course.instructor_name}</td>
                        <td className="px-6 py-4 text-gray-400 text-center">{course.lecture_count}</td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white/10 text-white">
                            {course.enrollment_count}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-right">{new Date(course.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
