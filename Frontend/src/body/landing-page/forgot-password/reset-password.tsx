import { http } from '../../../../services/http';
import { useState } from 'react';
import { useToast } from './../../../utils/ToastProvider';
import { Password } from 'primereact/password';
import { useNavigate } from 'react-router-dom';





const LandingPage = () => {

    const { showToast } = useToast();
    const navigate = useNavigate();
    
    // get email and token from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    const token = urlParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');



    const sendNewPasswordAndTokenToBackend = () => {

        if (newPassword !== confirmPassword) {
            showToast({
                severity: 'error',
                summary: 'Passwords do not match',
                detail: 'Please ensure that both password fields match.',
                life: 10000
            });
            return;
        }


        http.post('/auth/reset-password/energy-consultant', { email, token, newPassword })
            .then(data => {
                console.log('Reset password with token:', data);
                showToast({
                    severity: 'success',
                    summary: 'Reset password successful',
                    detail: 'Please log in with your new password.',
                    life: 10000
                });
                // Redirect to login page or home page after successful reset
                navigate('/#login');
            })
            .catch(error => {
                console.error('Error reseting your password:', error);
                showToast({
                    severity: 'error',
                    summary: 'Error reseting your password',
                    detail: 'Please try again with a new reset link.',
                    life: 10000
                });
            });
    }

    return (
        <>
            <div className="w-full container mx-auto mt-4">
                You can now enter a new password for your account. Please provide your password two times to ensure accuracy.
                <form onSubmit={(e) => { e.preventDefault(); sendNewPasswordAndTokenToBackend(); }}>
                    <div className="flex flex-col gap-y-4 mt-5">     
                        <label htmlFor="newPassword">New Password</label>
                        <Password
                            id="newPassword"
                            placeholder="Enter your new password"
                            toggleMask
                            inputClassName='w-full' 
                            pt={{ iconField: { root: { className: 'w-full' } } }}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <label htmlFor="confirmPassword">Confirm New Password</label>
                        <Password
                            id="confirmPassword"
                            placeholder="Confirm your new password"
                            toggleMask
                            inputClassName='w-full' 
                            pt={{ iconField: { root: { className: 'w-full' } } }}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <button
                            className="p-button p-component w-50 mx-auto flex items-center justify-center"
                        >
                            Reset Password
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default LandingPage;
