'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Trash2, Edit, Upload, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import api from '@/services/api';
import { useNavigate } from 'react-router-dom';

interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  instructor_name: string;
  created_at: string;
  lecture_count?: number;
  enrollment_count?: number;
}

interface Topic {
  id: number;
  name: string;
}

interface Video {
  id: number;
  title: string;
  duration: number;
  course_id: number;
  topic_id: number;
}

export default function AdminCoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Forms
  const [courseForm, setCourseForm] = useState({ title: '', description: '', thumbnail: '' });
  const [videoForm, setVideoForm] = useState({ title: '', duration: '', course_id: '', topic_id: '' });
  const [videoFile, setVideoFile] = useState<File | null>(null);

  // Expanded State for video management
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedCourseTopics, setSelectedCourseTopics] = useState<Topic[]>([]);
  const [selectedCourseVideos, setSelectedCourseVideos] = useState<Video[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);

  useEffect(() => {
    // Auth check is handled by ProtectedRoute now
    fetchCourses();
  }, [navigate]);

  useEffect(() => {
    if (selectedCourseId) {
      fetchCourseDetails(selectedCourseId);
    } else {
      setSelectedCourseTopics([]);
      setSelectedCourseVideos([]);
    }
  }, [selectedCourseId]);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      if (response.data.success) {
        setCourses(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseDetails = async (courseId: number) => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      if (res.data.success) {
        const courseData = res.data.data;
        setSelectedCourseTopics(courseData.topics || []);
        // Extract all videos from topics
        const allVideos: Video[] = [];
        courseData.topics?.forEach((t: any) => {
          t.lectures?.forEach((l: any) => {
            allVideos.push({
              id: l.id,
              title: l.title,
              duration: l.duration,
              course_id: courseId,
              topic_id: t.id,
            });
          });
        });
        setSelectedCourseVideos(allVideos);
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/courses', courseForm);
      setCourseForm({ title: '', description: '', thumbnail: '' });
      setShowCourseModal(false);
      fetchCourses();
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const handleUploadVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile || !videoForm.course_id || !videoForm.topic_id) {
      alert('Please select a file and all required fields.');
      return;
    }

    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('title', videoForm.title);
    formData.append('duration', videoForm.duration);
    formData.append('course_id', videoForm.course_id);
    formData.append('topic_id', videoForm.topic_id);

    try {
      await api.post('/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setVideoForm({ title: '', duration: '', course_id: '', topic_id: '' });
      setVideoFile(null);
      setShowVideoModal(false);

      // Refresh details if the current course was affected
      if (Number(videoForm.course_id) === selectedCourseId) {
        fetchCourseDetails(selectedCourseId);
      }
      fetchCourses();
    } catch (error) {
      console.error('Error uploading video:', error);
    }
  };

  const handleDeleteVideo = async (videoId: number) => {
    if (!confirm('Are you sure you want to delete this video?')) return;
    try {
      await api.delete(`/videos/${videoId}`);
      if (selectedCourseId) fetchCourseDetails(selectedCourseId);
    } catch (error) {
      console.error('Error deleting video:', error);
    }
  };

  const handleUpdateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    try {
      await api.put(`/videos/${editingVideo.id}`, {
        title: editingVideo.title,
        duration: editingVideo.duration,
      });
      setShowEditModal(false);
      setEditingVideo(null);
      if (selectedCourseId) fetchCourseDetails(selectedCourseId);
    } catch (error) {
      console.error('Error updating video:', error);
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((c) =>
      c.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [courses, search]);

  return (
    <>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Course & Video Management</h1>
            <p className="text-gray-400">Manage your educational content library</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={() => setShowCourseModal(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              New Course
            </Button>
            <Button onClick={() => setShowVideoModal(true)} variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Upload Video
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Course List */}
          <Card className="lg:col-span-1 h-[calc(100vh-200px)] flex flex-col">
            <CardHeader>
              <CardTitle>Courses</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search courses..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pr-2">
              {loading ? (
                <p className="text-gray-400 text-center py-4">Loading...</p>
              ) : (
                <div className="space-y-3">
                  {filteredCourses.map((course) => (
                    <div
                      key={course.id}
                      onClick={() => setSelectedCourseId(course.id)}
                      className={`p-4 rounded-xl cursor-pointer border transition-colors ${selectedCourseId === course.id
                        ? 'bg-blue-600/20 border-blue-500/50'
                        : 'bg-navy-800/50 border-navy-700 hover:border-navy-600'
                        }`}
                    >
                      <h3 className="font-semibold text-white mb-1">{course.title}</h3>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>{course.instructor_name}</span>
                        <span>{course.lecture_count || 0} lectures</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right: Topic/Video Details */}
          <Card className="lg:col-span-2 h-[calc(100vh-200px)] flex flex-col">
            <CardHeader>
              <CardTitle>
                {selectedCourseId
                  ? courses.find((c) => c.id === selectedCourseId)?.title
                  : 'Select a Course'}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {!selectedCourseId ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <Search className="h-12 w-12 mb-4 opacity-20" />
                  <p>Select a course to manage its content</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-white mb-3">Topics</h3>
                    {selectedCourseTopics.length === 0 ? (
                      <p className="text-gray-500 italic">No topics found.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {selectedCourseTopics.map((topic) => (
                          <div key={topic.id} className="p-3 bg-navy-800/50 rounded-lg border border-navy-700">
                            <span className="text-gray-200">{topic.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-white mb-3">Videos</h3>
                    {selectedCourseVideos.length === 0 ? (
                      <p className="text-gray-500 italic">No videos uploaded yet.</p>
                    ) : (
                      <div className="space-y-2">
                        <table className="w-full text-sm">
                          <thead className="text-left text-gray-400">
                            <tr>
                              <th className="pb-2">Title</th>
                              <th className="pb-2">Duration</th>
                              <th className="pb-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedCourseVideos.map((video) => (
                              <tr key={video.id} className="border-t border-navy-700/50">
                                <td className="py-3 text-white">{video.title}</td>
                                <td className="py-3 text-gray-400">{Math.floor(video.duration)}s</td>
                                <td className="py-3 text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setEditingVideo(video);
                                        setShowEditModal(true);
                                      }}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleDeleteVideo(video.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {showCourseModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Create Course</CardTitle>
                <button onClick={() => setShowCourseModal(false)} className="text-gray-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCourse} className="space-y-4">
                <Input
                  required
                  placeholder="Course title"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                />
                <textarea
                  required
                  className="w-full px-4 py-2.5 border-2 border-navy-700 bg-navy-800/50 text-white rounded-xl"
                  rows={4}
                  placeholder="Description"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                />
                <Input
                  placeholder="Thumbnail URL"
                  value={courseForm.thumbnail}
                  onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
                />
                <Button type="submit" className="w-full">
                  Create
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {showVideoModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upload MP4 Video</CardTitle>
                <button onClick={() => setShowVideoModal(false)} className="text-gray-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUploadVideo} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  required
                  placeholder="Video title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                />
                <Input
                  placeholder="Duration (seconds)"
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                />
                <select
                  required
                  className="px-4 py-2.5 border-2 border-navy-700 bg-navy-800/50 text-white rounded-xl"
                  value={videoForm.course_id}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, course_id: e.target.value, topic_id: '' })
                  }
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
                <select
                  required
                  className="px-4 py-2.5 border-2 border-navy-700 bg-navy-800/50 text-white rounded-xl"
                  value={videoForm.topic_id}
                  onChange={(e) => setVideoForm({ ...videoForm, topic_id: e.target.value })}
                >
                  <option value="">Select topic</option>
                  {selectedCourseTopics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="file"
                  accept="video/mp4"
                  className="px-4 py-2.5 border-2 border-navy-700 bg-navy-800/50 text-white rounded-xl"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                />
                <div className="md:col-span-2">
                  <Button type="submit" className="w-full">
                    Upload Video
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {showEditModal && editingVideo && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Edit Video</CardTitle>
                <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateVideo} className="space-y-4">
                <Input
                  required
                  value={editingVideo.title}
                  onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                />
                <Input
                  type="number"
                  value={editingVideo.duration || 0}
                  onChange={(e) =>
                    setEditingVideo({ ...editingVideo, duration: Number(e.target.value || 0) })
                  }
                />
                <Button type="submit" className="w-full">
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
