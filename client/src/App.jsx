import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AppLayout from './components/Layout/AppLayout';

// Auth pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Redirection entry point
import DashboardPage from './pages/DashboardPage';

// Admin pages
import CollegeInfoPage from './pages/CollegeInfoPage';
import DepartmentsPage from './pages/DepartmentsPage';
import CoursesPage from './pages/CoursesPage';
import FeesPage from './pages/FeesPage';
import FacilitiesPage from './pages/FacilitiesPage';
import EventsPage from './pages/EventsPage';
import TimetablePage from './pages/TimetablePage';
import MarkAttendancePage from './pages/MarkAttendancePage';
import AttendanceReportPage from './pages/AttendanceReportPage';

// Face AI pages
import FaceRegistrationPage from './pages/FaceRegistrationPage';
import FaceAttendancePage from './pages/FaceAttendancePage';

// Live session pages
import LiveSessionPage from './pages/LiveSessionPage';
import StudentMarkAttendancePage from './pages/StudentMarkAttendancePage';

// Role dashboards
import FacultyDashboard from './pages/FacultyDashboard';
import StudentDashboard from './pages/StudentDashboard';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* ── Public ──────────────────────────────── */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* ── Role Redirection Entry ──────────────── */}
                    <Route path="/dashboard" element={
                        <PrivateRoute><DashboardPage /></PrivateRoute>
                    } />

                    {/* ── Admin Portal ─────────────────────────── */}
                    <Route path="/admin/dashboard" element={
                        <PrivateRoute roles={['admin']}><DashboardPage /></PrivateRoute>
                    } />
                    <Route path="/admin/college" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="College Information"><CollegeInfoPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/departments" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Departments"><DepartmentsPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/courses" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Courses Management"><CoursesPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/fees" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Fees Management"><FeesPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/facilities" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Campus Facilities"><FacilitiesPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/events" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Event Management"><EventsPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/timetable" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Institution Timetable"><TimetablePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/mark-attendance" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Manual Attendance Log"><MarkAttendancePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/face-attendance" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="AI Face Attendance"><FaceAttendancePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/admin/attendance-report" element={
                        <PrivateRoute roles={['admin']}><AppLayout title="Attendance Analytics"><AttendanceReportPage /></AppLayout></PrivateRoute>
                    } />

                    {/* ── Faculty Portal ───────────────────────── */}
                    <Route path="/faculty" element={
                        <PrivateRoute roles={['faculty']}><FacultyDashboard /></PrivateRoute>
                    } />
                    <Route path="/faculty/timetable" element={
                        <PrivateRoute roles={['faculty']}><AppLayout title="My Schedule"><TimetablePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/faculty/mark-attendance" element={
                        <PrivateRoute roles={['faculty']}><AppLayout title="Take Attendance"><MarkAttendancePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/faculty/face-attendance" element={
                        <PrivateRoute roles={['faculty']}><AppLayout title="Face AI Attendance"><FaceAttendancePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/faculty/attendance-report" element={
                        <PrivateRoute roles={['faculty']}><AppLayout title="Attendance Reports"><AttendanceReportPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/faculty/live-session/:id" element={
                        <PrivateRoute roles={['faculty', 'admin']}><AppLayout title="Live Attendance Session"><LiveSessionPage /></AppLayout></PrivateRoute>
                    } />

                    {/* ── Student Portal ───────────────────────── */}
                    <Route path="/student" element={
                        <PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>
                    } />
                    <Route path="/student/attendance" element={
                        <PrivateRoute roles={['student']}><AppLayout title="My Attendance Records"><AttendanceReportPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/timetable" element={
                        <PrivateRoute roles={['student']}><AppLayout title="My Timetable"><TimetablePage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/fees" element={
                        <PrivateRoute roles={['student']}><AppLayout title="My Fees Status"><FeesPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/events" element={
                        <PrivateRoute roles={['student']}><AppLayout title="Campus Events"><EventsPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/facilities" element={
                        <PrivateRoute roles={['student']}><AppLayout title="College Facilities"><FacilitiesPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/register-face" element={
                        <PrivateRoute roles={['student']}><AppLayout title="Face AI Registration"><FaceRegistrationPage /></AppLayout></PrivateRoute>
                    } />
                    <Route path="/student/mark-attendance" element={
                        <PrivateRoute roles={['student']}><AppLayout title="Mark Attendance"><StudentMarkAttendancePage /></AppLayout></PrivateRoute>
                    } />

                    {/* ── Default & 404 ───────────────────────── */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={
                        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 text-center">
                            <div>
                                <h1 className="text-9xl font-black text-gray-200">404</h1>
                                <p className="text-xl font-bold text-gray-900 mt-4 uppercase tracking-widest">Page Not Found</p>
                                <p className="text-gray-500 mt-2 mb-8">The requested path does not exist or you don't have access.</p>
                                <Link to="/dashboard" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold transition-all hover:bg-blue-700 shadow-lg shadow-blue-100 uppercase tracking-widest text-xs inline-block">
                                    Return to Home
                                </Link>
                            </div>
                        </div>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
