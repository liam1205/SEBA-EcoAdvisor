import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../utils/AuthProvider';
import { useToast } from '../../utils/ToastProvider';

const LogoutComponent: React.FC = () => {
    const navigate = useNavigate();
    const { logoutUser } = useAuth();
    const { showToast } = useToast();
    const hasLoggedOut = useRef(false);

    useEffect(() => {
        if (hasLoggedOut.current) return;
        
        logoutUser();
        
        showToast({
            severity: 'success',
            summary: 'Logged out',
            detail: 'You have successfully logged out.',
            life: 3000,
        });

        // Navigate to home page
        navigate('/', { replace: true });
        
        hasLoggedOut.current = true;
    }, []);

    // Show loading or nothing while logout is processing
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <p className="text-lg">Logging out...</p>
            </div>
        </div>
    );
};

export default LogoutComponent;
