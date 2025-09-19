import { Dialog } from 'primereact/dialog';
import { TabView, TabPanel } from 'primereact/tabview';
import { useState } from 'react';
import { http } from '../../../services/http';
import { useToast } from './../../utils/ToastProvider';

import { useAuth } from '../../utils/AuthProvider.tsx';
import { Role } from '../../types/Role.tsx';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

type LoginPopupProps = {
    onLoginPopupClose: () => void;
};

const LoginPopup = ({ onLoginPopupClose }: LoginPopupProps) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regFirstName, setRegFirstName] = useState('');
    const [regLastName, setRegLastName] = useState('');

    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (window.location.hash === '#register') {
            setActiveIndex(1);
        }
    }, []);

    // Get query parameter
    const queryParams = new URLSearchParams(location.search);
    const emailForRegistration = queryParams.get('email');
    useEffect(() => {
        if (emailForRegistration) {
            setRegEmail(emailForRegistration);
        }
    }, [emailForRegistration]);

    const { loginUser } = useAuth();
    const navigate = useNavigate();

    const { showToast } = useToast();
    const [showError, setShowError] = useState(false);

    const handleRegister = () => {
        const hasRequired =
            regEmail &&
            regPassword &&
            regFirstName &&
            regLastName;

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

        // send registration data to the server
        http.post('/auth/register/energy-consultant', {
            email: regEmail,
            password: regPassword,
            firstname: regFirstName,
            lastname: regLastName,
        })
            .then((data) => {
                showToast({
                    severity: 'success',
                    summary: 'Registration successful!',
                    detail: 'Please check your email to verify your account.',
                    life: 10000,
                });
            })
            .catch((error) => {
                // check if error response contains a message
                let extractedMessage = 'An unknown error occurred';
                try {
                    const parsed = JSON.parse(error.message); // This works if error.message is a JSON string
                    extractedMessage = parsed.message || extractedMessage;
                } catch {
                    // fallback: use plain message if it's not valid JSON
                    extractedMessage = error.message || extractedMessage;
                }

                showToast({
                    severity: 'error',
                    summary: 'Registration failed',
                    detail:
                        'Please check your input and try again. ' +
                        extractedMessage,
                    life: 3000,
                });
            });
    };

    const handleLogin = async () => {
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
            await loginUser({ email, password }, Role.EnergyConsultant);
            onLoginPopupClose();
            navigate('/app');
            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'You have logged in!',
                life: 3000,
            });
        } catch (err: any) {
            if (err.message.includes('Email not validated')) {
                showToast({
                    severity: 'error',
                    summary: 'Email not validated',
                    detail: 'Please check your email for the validation link.',
                    life: 3000,
                });
            } else {
                showToast({
                    severity: 'error',
                    summary: 'Login Failed',
                    detail: 'Invalid email or password. Please try again.',
                    life: 3000,
                });
            }
        }
    };

    // check if there is a message in localStorage and show it
    const message = localStorage.getItem('message');
    if (message) {
        showToast({
            severity: 'error',
            summary: '',
            detail: message,
            life: 10000,
        });
        localStorage.removeItem('message'); // clear the message after showing it
    }

    return (
        <div>
            <Dialog
                visible={true}
                style={{ width: '50vw' }}
                onHide={() => {
                    onLoginPopupClose();
                }}
            >
                <TabView
                    activeIndex={activeIndex}
                    onTabChange={(e) => {
                        setActiveIndex(e.index);
                        setShowError(false);
                    }}
                    className='w-full'
                >
                    <TabPanel
                        header='Login'
                        headerStyle={{ width: '50%' }}
                        headerClassName='flex flex-col justify-between'
                    >
                        <div className='flex flex-col gap-y-4'>
                            <label htmlFor='email'>Email*</label>
                            <InputText
                                value={email}
                                keyfilter='email'
                                onChange={(e) => setEmail(e.target.value)}
                                type='email'
                                id='email'
                                placeholder='Enter your email'
                                className={`p-inputtext p-component ${showError && !email ? 'p-invalid placeholder-red-500' : ''}`}
                            />
                            <label htmlFor='password'>Password*</label>
                            <Password
                                value={password}
                                toggleMask
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder='Enter your password'
                                id='password'
                                inputClassName={`w-full ${showError && !password ? 'p-invalid placeholder-red-500' : ''}`}
                                pt={{
                                    iconField: {
                                        root: { className: 'w-full' },
                                    },
                                }}
                                feedback={false}
                            />
                            <Link
                                to='/forgot-password'
                                className='text-blue-500 hover:underline'
                            >
                                Forgot Password?
                            </Link>
                            <button
                                onClick={handleLogin}
                                className='p-button p-component mx-auto flex w-50 items-center justify-center'
                            >
                                Login
                            </button>
                        </div>
                    </TabPanel>
                    <TabPanel
                        header='Register'
                        headerStyle={{ width: '50%' }}
                        headerClassName='flex flex-col justify-between'
                    >
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleRegister();
                            }}
                        >
                            <div className='flex flex-col gap-y-4'>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div className='flex flex-col gap-y-4'>
                                        <label htmlFor='reg-firstname'>
                                            First Name*
                                        </label>
                                        <InputText
                                            value={regFirstName}
                                            keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                                            onChange={(e) =>
                                                setRegFirstName(e.target.value)
                                            }
                                            type='text'
                                            placeholder='Enter your first name'
                                            id='reg-firstname'
                                            className={`p-inputtext p-component ${showError && !regFirstName ? 'p-invalid placeholder-red-500' : ''}`}
                                        />
                                    </div>
                                    <div className='flex flex-col gap-y-4'>
                                        <label htmlFor='reg-lastname'>
                                            Last Name*
                                        </label>
                                        <InputText
                                            value={regLastName}
                                            keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                                            onChange={(e) =>
                                                setRegLastName(e.target.value)
                                            }
                                            type='text'
                                            placeholder='Enter your last name'
                                            id='reg-lastname'
                                            className={`p-inputtext p-component ${showError && !regLastName ? 'p-invalid placeholder-red-500' : ''}`}
                                        />
                                    </div>
                                </div>

                                <label htmlFor='reg-email'>Email*</label>
                                <InputText
                                    value={regEmail}
                                    keyfilter='email'
                                    onChange={(e) =>
                                        setRegEmail(e.target.value)
                                    }
                                    type='email'
                                    placeholder='Enter your email'
                                    id='reg-email'
                                    className={`p-inputtext p-component ${showError && !regEmail ? 'p-invalid placeholder-red-500' : ''}`}
                                />
                                <label htmlFor='reg-password'>Password*</label>
                                <div className='flex w-full justify-center'>
                                    <Password
                                        minLength={8}
                                        value={regPassword}
                                        onChange={(e) =>
                                            setRegPassword(e.target.value)
                                        }
                                        toggleMask
                                        placeholder='Enter your password'
                                        id='reg-password'
                                        className='w-full'
                                        inputClassName={`w-full ${showError && !regPassword ? 'p-invalid placeholder-red-500' : ''}`}
                                        pt={{
                                            iconField: {
                                                root: { className: 'w-full' },
                                            },
                                        }}

                                    />
                                </div>
                                <button className='p-button p-component mx-auto flex w-50 items-center justify-center'>
                                    Register
                                </button>
                            </div>
                        </form>
                    </TabPanel>
                </TabView>
            </Dialog>
        </div >
    );
};
export default LoginPopup;
