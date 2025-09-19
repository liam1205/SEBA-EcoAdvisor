import type React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { Role } from '../types/Role'; // Adjust the import path as necessary

interface ProtectedRouteProps {
    redirectPath: string;
    allowedRoles?: Role[];
    redirectAuthorizedUser?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    redirectPath,
    allowedRoles,
}) => {
    const { user, isUserLoadingFromStorage } = useAuth();
    const location = useLocation();
    if (!isUserLoadingFromStorage) {
        if (!user) {
            return (
                <Navigate
                    to={redirectPath}
                    state={{ from: location }}
                    replace
                />
            );
        }

        // If user has valid token but wrong role, redirect to their appropriate portal
        if (allowedRoles && !allowedRoles.includes(user.role as Role)) {
            // Redirect to appropriate portal based on user role
            if (user.role === Role.HouseOwner) {
                return <Navigate to='/houseowner-portal' replace />;
            }
            if (user.role === Role.EnergyConsultant) {
                return <Navigate to='/app' replace />;
            }

            // Fallback to original redirect path
            return (
                <Navigate
                    to={redirectPath}
                    state={{ from: location.pathname }}
                    replace
                />
            );
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;
