'use client';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { MoreHorizontal, ArrowUpRight } from 'lucide-react';

// Study Activity Data (Hours vs Lessons)
const activityData = [
    { name: 'Mo', earning: 2.5, spent: 3 },
    { name: 'Tu', earning: 4.0, spent: 5 },
    { name: 'We', earning: 1.5, spent: 2 },
    { name: 'Th', earning: 3.5, spent: 4 },
    { name: 'Fr', earning: 5.0, spent: 6 },
    { name: 'Sa', earning: 6.5, spent: 8 },
    { name: 'Su', earning: 4.0, spent: 3 },
];

// Course Progress Data (Line Chart)
const revenueData = [
    { name: 'Week 1', value: 20 },
    { name: 'Week 2', value: 45 },
    { name: 'Week 3', value: 65 }, // Peak
    { name: 'Week 4', value: 85 },
];

// Course Status (Doughnut)
const assetsData = [
    { name: 'In Progress', value: 8 },
    { name: 'Completed', value: 4 },
    { name: 'Not Started', value: 2 },
];
const COLORS = ['#8b5cf6', '#f59e0b', '#1e1b4b'];

export function DashboardCharts() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Study Activity Chart */}
            <Card className="col-span-1 lg:col-span-1 bg-card border-border shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-medium text-white">Study Activity</CardTitle>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="flex items-center gap-1 text-gray-400"><span className="w-2 h-2 rounded-full bg-[#8b5cf6]"></span> Hours</span>
                        <span className="flex items-center gap-1 text-gray-400"><span className="w-2 h-2 rounded-full bg-[#f97316]"></span> Lessons</span>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-[200px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={activityData} barGap={8}>
                                <CartesianGrid vertical={false} stroke="#1e1b4b" strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    tickFormatter={(value) => `$${value / 1000}k`}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ backgroundColor: '#0f101a', borderColor: '#1e1b4b', color: '#fff' }}
                                />
                                <Bar dataKey="earning" name="Hours" fill="#8b5cf6" radius={[4, 4, 4, 4]} barSize={8} />
                                <Bar dataKey="spent" name="Lessons" fill="#f97316" radius={[4, 4, 4, 4]} barSize={8} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Course Progress Chart */}
            <Card className="col-span-1 lg:col-span-1 bg-card border-border shadow-lg relative overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-medium text-white">Learning Curve</CardTitle>
                    <MoreHorizontal className="h-5 w-5 text-gray-500 cursor-pointer hover:text-white" />
                </CardHeader>
                <CardContent>
                    {/* Tooltip-like indicator */}
                    <div className="absolute top-[40%] left-[60%] z-10">
                        <div className="bg-[#ec4899] text-white text-xs font-bold px-2 py-1 rounded shadow-lg mb-1">
                            85%
                        </div>
                        <div className="w-3 h-3 bg-[#ec4899] rounded-full border-2 border-[#181824] ml-4"></div>
                    </div>

                    <div className="h-[200px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} stroke="#1e1b4b" strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    dy={10}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f101a', borderColor: '#1e1b4b', color: '#fff' }}
                                    formatter={(value: any) => [`${value}%`, 'Progress']}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#ec4899"
                                    strokeWidth={3}
                                    dot={false}
                                    activeDot={{ r: 6, fill: '#ec4899', stroke: '#fff' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Assets Chart */}
            <Card className="col-span-1 lg:col-span-1 bg-card border-border shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-medium text-white">Assets</CardTitle>
                    <MoreHorizontal className="h-5 w-5 text-gray-500 cursor-pointer hover:text-white" />
                </CardHeader>
                <CardContent className="flex items-center justify-center relative">
                    <div className="h-[200px] w-[200px] mt-4 relative">
                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10 pointer-events-none">
                            <span className="text-3xl font-bold text-white">12</span>
                            <span className="text-xs text-gray-400">Active Courses</span>
                        </div>

                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={assetsData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    startAngle={90}
                                    endAngle={-270}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {assetsData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#8b5cf6' : '#1e1b4b'} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Decorative colored ring segments similar to visual - Static for now */}
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#f59e0b] border-r-[#8b5cf6] border-b-[#ec4899] opacity-30 rotate-45 pointer-events-none"></div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
