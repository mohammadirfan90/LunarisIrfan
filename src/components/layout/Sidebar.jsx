import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';

const navItems = [
    { path: '/', icon: 'home', label: 'Dashboard' },
    { path: '/transactions', icon: 'wallet', label: 'Transactions' },
    { path: '/budgets', icon: 'pie-chart', label: 'Budgets' },
    { path: '/settings', icon: 'settings', label: 'Settings' },
];

const Sidebar = ({ isOpen, onClose }) => {
    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={`
        fixed top-0 left-0 bottom-0 w-64 bg-base-100 border-r border-base-300 z-50
        flex flex-col transition-transform duration-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}>
                {/* Logo */}
                <div className="p-4 border-b border-base-300">
                    <div className="flex items-center gap-2 text-primary">
                        <Icon name="dollar" size={28} />
                        <span className="text-xl font-bold text-base-content">Clarity</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="flex flex-col gap-1">
                        {navItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    end={item.path === '/'}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isActive
                                            ? 'bg-primary text-primary-content shadow-md'
                                            : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
                                        }`
                                    }
                                    onClick={onClose}
                                >
                                    <Icon name={item.icon} size={20} />
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-base-300">
                    <p className="text-xs text-center text-base-content/50 leading-relaxed">
                        Your data stays private.<br />
                        Always encrypted, never shared.
                    </p>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
