'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  gradient = 'from-blue-500 to-blue-600'
}: StatsCardProps) {
  return (
    <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 shadow-lg">
      <CardContent className="p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-gray-400">{title}</p>
            {/* Icon with soft glow */}
            <div className="p-2 rounded-lg bg-white/5 text-white/80">
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <div>
            <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
            {/* Fake trend indicator for visual match */}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded flex items-center gap-1">
                ▲ 10 %
              </span>
              <span className="text-xs text-gray-500">more then avg</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
