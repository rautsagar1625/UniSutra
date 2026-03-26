import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Strict Role Redirection
    if (roles && !roles.includes(user.role)) {
        // Redirect based on their actual role if they try to access something forbidden
        if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
        if (user.role === 'faculty') return <Navigate to="/faculty" replace />;
        if (user.role === 'student') return <Navigate to="/student" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default PrivateRoute;
