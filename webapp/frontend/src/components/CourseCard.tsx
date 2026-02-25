'use client';

import { Link } from 'react-router-dom';
import { Clock, BookOpen } from 'lucide-react';

interface CourseCardProps {
  id: number;
  title: string;
  description?: string;
  thumbnail?: string;
  instructor_name?: string;
  lecture_count?: number;
  progress?: number;
  completed_lessons?: number;
  total_lessons?: number;
}

export function CourseCard({
  id,
  title,
  description,
  thumbnail,
  instructor_name,
  lecture_count,
  progress,
  completed_lessons,
  total_lessons
}: CourseCardProps) {
  return (
    <div className="h-full flex flex-col bg-[#0f101a]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300">
      <div className="relative h-48 w-full overflow-hidden group">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-800 to-gray-900">
            <BookOpen className="h-16 w-16 text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Link to={`/courses/${id}`}>
            <button className="bg-white/20 backdrop-blur-md border border-white/40 text-white rounded-full px-6 py-2 font-medium hover:bg-white/30 transition-all transform hover:scale-105">
              Resume
            </button>
          </Link>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 leading-tight">
          {title}
        </h3>

        {instructor_name && (
          <p className="text-sm text-gray-400 mb-4 font-medium">
            with <span className="text-purple-400">{instructor_name}</span>
          </p>
        )}

        {description && (
          <p className="text-sm text-gray-500 mb-6 line-clamp-2 flex-1">
            {description}
          </p>
        )}

        <div className="space-y-4 mt-auto">
          {progress !== undefined && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold tracking-wide">
                <span className="text-gray-400 uppercase">Progress</span>
                <span className="text-purple-400">{progress}%</span>
              </div>
              <div className="w-full bg-gray-800/50 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <Link to={`/learn/${id}`} className="block">
            <button className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-purple-900/20">
              Continue Learning
            </button>
          </Link>
        </div>
      </div>
    </div >
  );
}
