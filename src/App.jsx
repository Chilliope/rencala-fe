import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute.jsx';
import MainLayout from './components/MainLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TasksPage from './pages/Tasks.jsx';
import CalendarPage from './pages/Calendar.jsx';
import LoginPage from './pages/Login.jsx';
import RegisterPage from './pages/Register.jsx';
import GithubCallbackPage from './pages/GithubCallback.jsx';
import ProfilePage from './pages/Profile.jsx';
import FriendsPage from './pages/Friends.jsx';
import ChatPage from './pages/Chat.jsx';

function NotFound() {
    return <div className="grid min-h-screen place-items-center bg-canvas px-6 text-center"><div><p className="font-display text-6xl font-extrabold tracking-tighter text-brand">404</p><h1 className="mt-3 font-display text-2xl font-extrabold text-ink">This page wandered off.</h1><p className="mt-2 text-sm text-muted">The page you are looking for does not exist.</p><a href="/app" className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white">Back to Rencala</a></div></div>;
}

export default function App() {
    return <Routes>
        <Route path="/auth/callback" element={<GithubCallbackPage />} />
        <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="friends" element={<FriendsPage />} />
                <Route path="messages" element={<ChatPage />} />
                <Route path="profile" element={<ProfilePage />} />
            </Route>
        </Route>
        <Route path="/" element={<Navigate to="/app" replace />} />
        <Route path="*" element={<NotFound />} />
    </Routes>;
}
