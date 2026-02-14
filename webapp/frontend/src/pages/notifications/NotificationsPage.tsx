'use client';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/Button';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data.success) {
          setItems(res.data.data || []);
        }
      } catch (error: any) {
        if (error?.response?.status === 401) {
          navigate('/auth/login');
          return;
        }
        console.error('Failed to load notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [navigate]);

  const markRead = async (id: number) => {
    await api.patch(`/notifications/${id}/read`);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <div className="flex h-screen navy-gradient">
      <Sidebar role="student" />
      <div className="flex-1 flex flex-col lg:ml-64">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-6">Notifications</h1>
            {loading ? (
              <p className="text-gray-400">Loading notifications...</p>
            ) : items.length === 0 ? (
              <p className="text-gray-400">No notifications.</p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="glass-effect rounded-2xl border border-navy-700 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-white font-semibold">{item.title}</p>
                        <p className="text-gray-300 text-sm mt-1">{item.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>
                      {!item.is_read && (
                        <Button size="sm" variant="outline" onClick={() => markRead(item.id)}>
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
