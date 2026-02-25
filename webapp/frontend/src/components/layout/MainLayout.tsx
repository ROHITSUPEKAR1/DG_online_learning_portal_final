import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export const MainLayout = () => {
    return (
        <div className="flex min-h-screen bg-background font-sans text-white">
            <Sidebar role="student" />
            <div className="flex-1 flex flex-col ml-0 md:ml-[280px] transition-all duration-300">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 md:pt-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
