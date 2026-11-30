import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const clearSession = useCallback(() => {
        sessionStorage.removeItem('rencala_access_token');
        setUser(null);
    }, []);

    useEffect(() => {
        let active = true;

        async function restoreSession() {
            const token = sessionStorage.getItem('rencala_access_token');
            if (!token) {
                if (active) setLoading(false);
                return;
            }

            try {
                const response = await api.get('/auth/me');
                if (active) setUser(response.data.data.user);
            } catch {
                if (active) clearSession();
            } finally {
                if (active) setLoading(false);
            }
        }

        restoreSession();
        const onUnauthorized = () => clearSession();
        window.addEventListener('rencala:unauthorized', onUnauthorized);

        return () => {
            active = false;
            window.removeEventListener('rencala:unauthorized', onUnauthorized);
        };
    }, [clearSession]);

    const completeGoogleSignIn = useCallback(async ticket => {
        const response = await api.post('/auth/exchange', { ticket });
        const payload = response.data.data;
        sessionStorage.setItem('rencala_access_token', payload.access_token);
        setUser(payload.user);
        return payload.user;
    }, []);

    const refreshUser = useCallback(async () => {
        const response = await api.get('/auth/me');
        const nextUser = response.data.data.user;
        setUser(nextUser);
        return nextUser;
    }, []);

    const logout = useCallback(async () => {
        try {
            if (sessionStorage.getItem('rencala_access_token')) {
                await api.post('/auth/logout');
            }
        } finally {
            clearSession();
        }
    }, [clearSession]);

    const value = useMemo(() => ({
        user,
        loading,
        isAuthenticated: Boolean(user),
        completeGoogleSignIn,
        refreshUser,
        logout,
    }), [user, loading, completeGoogleSignIn, refreshUser, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used inside AuthProvider.');
    return context;
}
