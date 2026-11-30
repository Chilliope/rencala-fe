import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingScreen from './LoadingScreen.jsx';

export function ProtectedRoute() {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) return <LoadingScreen />;
    if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    return <Outlet />;
}

export function GuestRoute() {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <LoadingScreen />;
    if (isAuthenticated) return <Navigate to="/app" replace />;
    return <Outlet />;
}
