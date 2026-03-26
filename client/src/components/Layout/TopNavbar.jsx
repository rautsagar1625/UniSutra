import { useAuth } from '../../context/AuthContext';
import { BellIcon } from '../Icons';

const TopNavbar = ({ title }) => {
    const { user } = useAuth();
    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

    return (
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-8 h-16 flex items-center justify-between">
            <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">{title}</h1>
            </div>

            <div className="flex items-center gap-3">
                {/* Notification bell */}
                <button className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors">
                    <BellIcon className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-white" />
                </button>

                {/* Divider */}
                <div className="w-px h-6 bg-gray-100" />

                {/* User info */}
                <div className="flex items-center gap-2.5">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">{user?.name}</p>
                        <p className="text-[11px] text-gray-400 capitalize">{user?.role}</p>
                    </div>
                    <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {initials}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopNavbar;
