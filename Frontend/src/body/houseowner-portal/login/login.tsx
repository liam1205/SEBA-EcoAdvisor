import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { useAuth } from '../../../utils/AuthProvider';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Role } from '../../../types/Role';
import { useToast } from '../../../utils/ToastProvider';
import { ForgotPasswordDialog } from './forgot-password-dialog';

const Login = () => {
    const { showToast } = useToast();
    const messageShownRef = useRef(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { user, loginUser, isLoading, error } = useAuth();
    const [forgotPasswordDialogVisible, setForgotPasswordDialogVisible] =
        useState(false);

    const from = location.state?.from.pathname || '/houseowner-portal';
    const [showError, setShowError] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (user && user.role === Role.HouseOwner) {
            navigate(from, { replace: true });
        }
    }, [user, from, navigate]);

    const formAction = async () => {
        const userInfo = {
            email: email,
            password: password,
        };

        const hasRequired =
            email &&
            password;

        if (!hasRequired) {
            setShowError(true);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `Please fill in all required fields.`,
                life: 3000,
            });

            return;
        }

        setShowError(false);

        try {
            await loginUser(userInfo, Role.HouseOwner);
            // navigate('/app/profile')
            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'You have logged in!',
                life: 3000,
            });
        } catch (err) {
            showToast({
                severity: 'error',
                summary: 'Login Failed',
                detail: 'Invalid email or password. Please try again.',
                life: 3000,
            });
        }
    };

    useEffect(() => {
        const message = localStorage.getItem('message');

        if (message && !messageShownRef.current) {
            showToast({
                severity: 'error',
                summary: '',
                detail: message,
                life: 10000,
            });
            localStorage.removeItem('message');
            messageShownRef.current = true;
        }
    }, []);

    const handleForgotPassword = () => {
        setForgotPasswordDialogVisible(true);
    };

    const handleDialogHide = () => {
        setForgotPasswordDialogVisible(false);
    };

    const header = (
        <div className='flex flex-col space-y-1 px-6 pt-6'>
            <h1 className='text-center text-xl font-bold'>Houseowner Portal</h1>
            <p className='text-center text-sm text-gray-500'>
                This is your secure portal to access your project information
                and communicate with your energy consultant.
            </p>
        </div>
    );

    const footer = (
        <div className='flex flex-col items-center space-y-2'>
            <p className='text-center text-xs text-gray-400'>
                If you're having trouble logging in, please contact your energy
                consultant.
            </p>
        </div>
    );

    return (
        <>
            <ForgotPasswordDialog
                visible={forgotPasswordDialogVisible}
                onHide={handleDialogHide}
            />
            <div className='flex min-h-screen items-center justify-center'>
                <Card
                    className='w-full max-w-md'
                    header={header}
                    footer={footer}
                >

                    <div className='mb-5 flex flex-col items-stretch space-y-3'>
                        <div>
                            <label
                                className='block font-bold'
                                htmlFor='email'
                            >
                                Email*
                            </label>

                            <InputText
                                id='email'
                                type='email'
                                autoComplete='email'
                                placeholder='Enter your email'
                                className={`w-full ${showError && !email ? 'p-invalid placeholder-red-500' : ''}`}
                                name='email'
                                keyfilter='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            ></InputText>
                        </div>
                        <div>
                            <label
                                className='block font-bold'
                                htmlFor='password'
                            >
                                Password*
                            </label>
                            <div className='flex w-full justify-center'>
                                <Password
                                    inputId='password'
                                    placeholder='Enter your password'
                                    name='password'
                                    feedback={false}
                                    toggleMask
                                    inputClassName='w-full'
                                    className='w-full'
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    pt={{
                                        input: {
                                            autoComplete: 'password',
                                            className: showError && !password ? 'p-invalid placeholder-red-500' : '',
                                        },
                                        iconField: {
                                            root: {
                                                className: 'w-full',
                                            },
                                        },
                                    }}
                                />
                            </div>
                            <div
                                className='mt-3 cursor-pointer text-blue-500 hover:underline'
                                onClick={handleForgotPassword}
                            >
                                Forgot Password?
                            </div>
                        </div>
                    </div>
                    <Button
                        disabled={isLoading}
                        className='w-full'
                        label='Access Portal'
                        type='submit'
                        onClick={formAction}
                    />
                </Card>
            </div>
        </>
    );
};

export default Login;
