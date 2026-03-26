import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

// ─── Create context ───────────────────────────────────
const AuthContext = createContext(null);

// ─── Custom hook for easy access ─────────────────────
export const useAuth = () => useContext(AuthContext);

// ─── Provider component ───────────────────────────────
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('unisutra_token'));
    const [loading, setLoading] = useState(true); // true while checking saved session

    // On mount: if token exists, verify it by fetching /me
    useEffect(() => {
        const verifySession = async () => {
            const savedToken = localStorage.getItem('unisutra_token');
            if (savedToken) {
                try {
                    const { data } = await api.get('/auth/me');
                    setUser(data.user);
                } catch {
                    // Token invalid or expired – clear storage
                    localStorage.removeItem('unisutra_token');
                    localStorage.removeItem('unisutra_user');
                    setToken(null);
                    setUser(null);
                }
            }
            setLoading(false);
        };
        verifySession();
    }, []);

    // ─── Login: save token + user to state & localStorage ───
    const login = (tokenValue, userData) => {
        localStorage.setItem('unisutra_token', tokenValue);
        localStorage.setItem('unisutra_user', JSON.stringify(userData));
        setToken(tokenValue);
        setUser(userData);
    };

    // ─── Logout: clear everything ───────────────────────────
    const logout = () => {
        localStorage.removeItem('unisutra_token');
        localStorage.removeItem('unisutra_user');
        setToken(null);
        setUser(null);
    };

    const value = { user, token, loading, login, logout };

    return (
        <AuthContext.Provider value={value}>
            {loading ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : children}
        </AuthContext.Provider>
    );
};
