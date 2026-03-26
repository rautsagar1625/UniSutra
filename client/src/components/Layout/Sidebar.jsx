import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    DashboardIcon, CollegeIcon, BuildingIcon, BookIcon, FeesIcon, CalendarIcon,
    ClipboardIcon, CameraIcon, ChartIcon, StarIcon, LayersIcon, LogOutIcon, GradCapIcon,
} from '../Icons';

const ADMIN_ITEMS = [
    { to: '/admin/dashboard',         label: 'Dashboard',       Icon: DashboardIcon },
    { to: '/admin/college',           label: 'College Info',    Icon: CollegeIcon   },
    { to: '/admin/departments',       label: 'Departments',     Icon: BuildingIcon  },
    { to: '/admin/courses',           label: 'Courses',         Icon: BookIcon      },
    { to: '/admin/fees',              label: 'Fees',            Icon: FeesIcon      },
    { to: '/admin/timetable',         label: 'Timetable',       Icon: CalendarIcon  },
    { to: '/admin/mark-attendance',   label: 'Mark Attendance', Icon: ClipboardIcon },
    { to: '/admin/face-attendance',   label: 'Face AI',         Icon: CameraIcon    },
    { to: '/admin/attendance-report', label: 'Reports',         Icon: ChartIcon     },
    { to: '/admin/events',            label: 'Events',          Icon: StarIcon      },
    { to: '/admin/facilities',        label: 'Facilities',      Icon: LayersIcon    },
];

const FACULTY_ITEMS = [
    { to: '/faculty',                    label: 'Dashboard',          Icon: DashboardIcon },
    { to: '/faculty/timetable',          label: 'My Schedule',        Icon: CalendarIcon  },
    { to: '/faculty/mark-attendance',    label: 'Take Attendance',    Icon: ClipboardIcon },
    { to: '/faculty/face-attendance',    label: 'Face AI Attendance', Icon: CameraIcon    },
    { to: '/faculty/attendance-report',  label: 'Reports',            Icon: ChartIcon     },
];

const STUDENT_ITEMS = [
    { to: '/student',               label: 'Dashboard',       Icon: DashboardIcon },
    { to: '/student/attendance',    label: 'My Attendance',   Icon: ClipboardIcon },
    { to: '/student/timetable',     label: 'My Timetable',    Icon: CalendarIcon  },
    { to: '/student/fees',          label: 'My Fees',         Icon: FeesIcon      },
    { to: '/student/register-face', label: 'Register Face',   Icon: CameraIcon    },
    { to: '/student/events',        label: 'Events',          Icon: StarIcon      },
    { to: '/student/facilities',    label: 'Facilities',      Icon: LayersIcon    },
];

const ROLE_BADGE = {
    admin:   'bg-blue-100 text-blue-700',
    faculty: 'bg-purple-100 text-purple-700',
    student: 'bg-emerald-100 text-emerald-700',
};

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/login'); };

    const menuItems = user?.role === 'admin' ? ADMIN_ITEMS
        : user?.role === 'faculty' ? FACULTY_ITEMS
        : STUDENT_ITEMS;

    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

    return (
        <aside className="w-[260px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">

            {/* Brand */}
            <div className="px-5 py-5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                        <GradCapIcon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <p className="font-bold text-gray-900 text-[15px] leading-tight">UniSutra</p>
                        <p className="text-[11px] text-gray-400 font-medium">College Management</p>
                    </div>
                </div>
            </div>

            {/* User card */}
            <div className="px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 font-bold text-gray-500 text-sm">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-tight truncate">{user?.name}</p>
                        <span className={`inline-block mt-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${ROLE_BADGE[user?.role] || 'bg-gray-100 text-gray-500'}`}>
                            {user?.role}
                        </span>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto scrollbar-hide py-3 px-3">
                <p className="px-2 mb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Navigation</p>
                <ul className="space-y-0.5">
                    {menuItems.map(({ to, label, Icon }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                end={to === '/admin/dashboard' || to === '/faculty' || to === '/student'}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                                        isActive
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                                        <span>{label}</span>
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Logout */}
            <div className="px-3 py-4 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                    <LogOutIcon className="w-[18px] h-[18px] flex-shrink-0" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
