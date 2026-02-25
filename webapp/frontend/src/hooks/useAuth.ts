import { useAuthStore } from '../store/useAuthStore';

export const useAuth = () => {
    const { user, token, setUser, setToken, logout } = useAuthStore();

    return {
        user,
        token,
        isAuthenticated: !!token,
        isAdmin: user?.role === 'admin',
        setUser,
        setToken,
        logout,
    };
};
