'use client';

import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  GraduationCap,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

interface SidebarProps {
  role: 'admin' | 'student';
}

export function Sidebar({ role }: SidebarProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const studentLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/courses', label: 'My Courses', icon: BookOpen },
    { href: '/notifications', label: 'Notifications', icon: Bell },
  ];



  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { href: '/admin/users', label: 'Users', icon: Users },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    window.location.href = '/auth/login';
  };

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl glass-card shadow-lg"
      >
        {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen bg-card border-r border-border transition-transform duration-300 z-40",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "w-[280px]"
        )}
      >
        <div className="flex flex-col h-full p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-wide">DreamsGuider</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-8 overflow-y-auto custom-scrollbar">
            {/* Main Section */}
            <div>
              <p className="px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">Main</p>
              <div className="space-y-2">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                        isActive
                          ? "text-white shadow-lg shadow-primary/20"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {isActive && (
                        <div className="absolute inset-0 bg-active-nav opacity-100" />
                      )}

                      <div className={cn(
                        "relative z-10 p-1 rounded-lg transition-colors",
                        isActive ? "bg-primary/20" : "bg-transparent group-hover:bg-white/5"
                      )}>
                        <Icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-gray-400 group-hover:text-white")} />
                      </div>
                      <span className="relative z-10 font-medium">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* General Section (Static for now to match look, or add more links) */}
            <div>
              <p className="px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">General</p>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-left">
                  <div className="p-1"><Users className="h-5 w-5" /></div>
                  <span className="font-medium">Profile</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-left"
                >
                  <div className="p-1"><LogOut className="h-5 w-5" /></div>
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </nav>


        </div>
      </aside>
    </>
  );
}
