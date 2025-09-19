import React, { useContext, useState, useEffect, createContext } from 'react';
import type { User } from '../types/User';
import { Role } from '../types/Role';
import { http } from '../../services/http';

interface LoginInfo {
    email: string;
    password: string;
}

interface AuthContextType {
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
    user: User | null;
    loginUser: (loginInfo: LoginInfo, role: Role) => void;
    logoutUser: () => void;
    isLoading: boolean;
    error: any;
    isUserLoadingFromStorage: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isUserLoadingFromStorage, setIsUserLoadingFromStorage] =
        useState<boolean>(true);

    //check if localstorage already has user
    useEffect(() => {
        setIsUserLoadingFromStorage(true);
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setIsUserLoadingFromStorage(false);
    }, []);

    //sync user to localstorage
    useEffect(() => {
        if (isUserLoadingFromStorage) {
            return;
        }
        if (user) {
            setIsLoading(true);
            localStorage.setItem('user', JSON.stringify(user));
            setIsLoading(false);
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    const loginUser = async (loginInfo: LoginInfo, role: Role) => {
        setIsLoading(true);
        setError(null);
        let path = '/auth/login';
        if (role == Role.EnergyConsultant) {
            path = path + '/energy-consultant';
        } else {
            path = path + '/houseowner';
        }

        return http
            .post<{
                user: User;
            }>(path, loginInfo)
            .then((response) => {
                localStorage.setItem('user', JSON.stringify(response.user));
                setUser(response.user);
                setIsLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setIsLoading(false);
                throw error;
            });
    };

    const logoutUser = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const contextData = {
        setUser: setUser,
        user: user,
        loginUser: loginUser,
        logoutUser: logoutUser,
        isLoading: isLoading,
        error: error,
        isUserLoadingFromStorage: isUserLoadingFromStorage,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export default AuthContext;
