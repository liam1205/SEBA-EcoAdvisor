
import { http } from '../../services/http';
import { useState } from 'react';

const RegistrationValidation = () => {

    // get email and token from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    const token = urlParams.get('token');
    const [validated, setValidated] = useState(false);

    // Validate email and token
    if (!email || !token) {
        console.error('Email or token is missing in the URL parameters.');
    }
    if (email && token) {

        http.post('/auth/validate-email', { email, token })
        .then(response => {
            console.log('Email validation successful:', response);
            setValidated(true);
        }
        )
        .catch(error => {
            console.error('Error during email validation:', error);
            setValidated(false);
        }
    );
        


    }



    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">

                { !validated && (
                    <div>
                        <h2 className="text-2xl font-bold mb-6 text-center">Registration Validation</h2>
                        <p className="text-gray-700 mb-4">
                            Please check your email for a verification link to complete your registration.
                        </p>
                        <p className="text-gray-700 mb-4">
                            If you haven't received the email, please check your spam folder or try resending the verification email.
                        </p>
                    </div>
                )}
                { validated && (
                    <div>
                        <h2 className="text-2xl font-bold mb-6 text-center">Email Verified Successfully!</h2>
                        <p className="text-green-700 mb-4">
                            Your email has been successfully verified. You can now log in to your account.
                        </p>
                        <div className="text-center">
                            <button
                                className="mx-auto mt-4 px-4 py-2 cursor-pointer bg-blue-500 text-white rounded hover:bg-blue-600"
                                onClick={() => window.location.href = '/#login'}
                                >
                                    Go to Login     
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
export default RegistrationValidation;