import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Password } from 'primereact/password';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../utils/ToastProvider';
import { FloatLabel } from 'primereact/floatlabel';
import { http } from '../../../../services/http';
import { useState } from 'react';

const ResetPassword = () => {
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [passwordForm, setPasswordForm] = useState({
        newPassword: '',
        confirmPassword: '',
    });

    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    const token = urlParams.get('token');

    const formAction = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            showToast({
                severity: 'error',
                summary: 'Passwords do not match',
                detail: 'Please ensure that both password fields match.',
                life: 10000,
            });
            return;
        }

        try {
            await http.post<{ message: string }>(
                '/auth/reset-password/houseowner',
                {
                    email,
                    token,
                    newPassword: passwordForm.newPassword,
                },
            );

            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'You have set your new password!',
                life: 3000,
            });

            navigate('/houseowner-portal/login');
        } catch (err) {
            showToast({
                severity: 'error',
                summary: 'Password reset Failed',
                detail: 'Please try again.',
                life: 3000,
            });
        }
    };

    const header = (
        <div className='flex justify-center pt-6'>
            <h1 className='text-2xl font-bold'>Set your new password</h1>
        </div>
    );

    return (
        <div className='flex min-h-screen items-center justify-center'>
            <Card className='w-full max-w-md' header={header}>
                <form action={formAction} className='flex flex-col gap-7'>
                    <FloatLabel>
                        <Password
                            inputId='newPassword'
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                                setPasswordForm((prev) => ({
                                    ...prev,
                                    newPassword: e.target.value,
                                }))
                            }
                            toggleMask
                            pt={{
                                input: {
                                    className: 'w-full',
                                    autoComplete: 'new-password',
                                },
                                iconField: {
                                    root: { className: 'w-full' },
                                },
                            }}
                            className='w-full'
                        />
                        <label htmlFor='newPassword'>New Password*</label>
                    </FloatLabel>
                    <FloatLabel>
                        <Password
                            inputId='confirmPassword'
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                                setPasswordForm((prev) => ({
                                    ...prev,
                                    confirmPassword: e.target.value,
                                }))
                            }
                            feedback={false}
                            toggleMask
                            pt={{
                                input: {
                                    className: 'w-full',
                                    autoComplete: 'new-password',
                                },
                                iconField: {
                                    root: { className: 'w-full' },
                                },
                            }}
                            className='w-full'
                        />
                        <label htmlFor='confirmPassword'>
                            Confirm New Password*
                        </label>
                    </FloatLabel>

                    <Button
                        label='Change Password'
                        type='submit'
                        disabled={
                            !passwordForm.newPassword ||
                            !passwordForm.confirmPassword
                        }
                    />
                </form>
            </Card>
        </div>
    );
};

export default ResetPassword;
