// Frontend/src/body/houseowner-portal/profile/profile.tsx
import { useState } from 'react';
import { Button } from 'primereact/button';
import { Password } from 'primereact/password';
import { FloatLabel } from 'primereact/floatlabel';
import { useToast } from '../../../../utils/ToastProvider';
import { http } from '../../../../../services/http';

const Profile = () => {
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const { showToast } = useToast();

    const handleChangePassword = async () => {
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
            await http.put('/houseowner-portal/me/password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });

            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });

            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'Password changed successfully',
                life: 3000,
            });
        } catch (requestError: any) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to change password: ' + requestError.message,
                life: 3000,
            });
        }
    };

    return (
        <div className='flex justify-center p-6'>
            <div className='flexl flex-col'>
                <h1 className='text-2xl font-bold'>Change Password</h1>
                <form
                    action={handleChangePassword}
                    className='mt-7 flex flex-col gap-7'
                >
                    <FloatLabel>
                        <Password
                            inputId='currentPassword'
                            value={passwordForm.currentPassword}
                            onChange={(e) =>
                                setPasswordForm((prev) => ({
                                    ...prev,
                                    currentPassword: e.target.value,
                                }))
                            }
                            feedback={false}
                            toggleMask
                            pt={{
                                input: {
                                    className: 'w-full',
                                    autoComplete: 'current-password',
                                },
                                iconField: {
                                    root: { className: 'w-full' },
                                },
                            }}
                            className='w-full'
                        />
                        <label htmlFor='currentPassword'>
                            Current Password
                        </label>
                    </FloatLabel>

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
                        <label htmlFor='newPassword'>New Password</label>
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
                            Confirm New Password
                        </label>
                    </FloatLabel>

                    <Button
                        label='Change Password'
                        type='submit'
                        disabled={
                            !passwordForm.currentPassword ||
                            !passwordForm.newPassword ||
                            !passwordForm.confirmPassword
                        }
                    />
                </form>
            </div>
        </div>
    );
};

export default Profile;
