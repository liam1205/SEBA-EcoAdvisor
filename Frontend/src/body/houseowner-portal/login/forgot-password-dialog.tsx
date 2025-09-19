import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { useToast } from '../../../utils/ToastProvider';
import { http } from '../../../../services/http';

interface ForgotPasswordDialogProps {
    visible: boolean;
    onHide: () => void;
}

export const ForgotPasswordDialog: React.FC<ForgotPasswordDialogProps> = ({
    visible,
    onHide,
}) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const { showToast } = useToast();

    const [showError, setShowError] = useState(false);

    const handleClose = () => {
        setEmail('');
        setSuccessMessage('');
        onHide();
    };

    React.useEffect(() => {
        if (!visible) {
            handleClose();
        }
    }, [visible]);

    const handleSubmit = async () => {
        if (!email) {
            setShowError(true);
            showToast({
                severity: 'error',
                detail: 'Please enter your email address',
            });
            return;
        }

        setShowError(false);

        setLoading(true);

        try {
            const response = await http.post<{ message: string }>(
                '/auth/forgot-password/houseowner',
                {
                    email,
                },
            );
            setSuccessMessage(response.message);
            showToast({
                severity: 'success',
                detail: 'Password reset link sent to your email',
            });
            setEmail('');
        } catch (error) {
            showToast({
                severity: 'error',
                detail: 'Failed to send reset link',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            header={successMessage ? 'Email has been sent' : 'Forgot Password'}
            visible={visible}
            onHide={onHide}
            modal
        >
            {successMessage ? (
                <Message
                    severity='success'
                    text={successMessage}
                    className='mb-4'
                />
            ) : (
                <>
                    <div>
                        <p>
                            Enter your email below and we'll send you a link to
                            reset your password.
                        </p>
                    </div>
                    <div className='p-fluid mt-6'>
                        <div className='field'>
                            <label className='font-bold' htmlFor='email'>
                                Email*
                            </label>
                            <InputText
                                id='email'
                                type='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder='Enter your email'
                                keyfilter='email'
                                className={showError && !email ? 'p-invalid placeholder-red-500' : ''}
                            />
                        </div>
                        <Button
                            label='Send Reset Link'
                            onClick={handleSubmit}
                            loading={loading}
                            className='mt-3 w-full'
                        />
                    </div>
                </>
            )}
        </Dialog>
    );
};
