import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const pageInfo = {
    '/': { title: 'Dashboard' },
    '/transactions': { title: 'Transactions' },
    '/budgets': { title: 'Budgets' },
    '/settings': { title: 'Settings' }
};

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const currentPage = pageInfo[location.pathname] || { title: 'Clarity Finance' };

    return (
        <div className="flex min-h-screen bg-base-200">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="flex-1 flex flex-col min-w-0 md:ml-64">
                <Header
                    title={currentPage.title}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
