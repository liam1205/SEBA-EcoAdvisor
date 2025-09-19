import { http } from '../../../../services/http';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import { useToast } from './../../../utils/ToastProvider';




const LandingPage = () => {

    const { showToast } = useToast();
    

    const [email, setEmail] = useState('');

    const sendEmailToBackend = () => {
        http.post('/auth/forgot-password/energy-consultant', { email })
            .then(data => {
                // You can show a success message to the user here
                showToast({
                    severity: 'success',
                    summary: 'Reset link sent',
                    detail: 'Please check your email for the password reset link.',
                    life: 10000
                });
            })
            .catch(error => {
                console.error('Error sending reset link:', error);
                // Handle error, e.g., show an error message to the user
                showToast({
                    severity: 'error',
                    summary: 'Error sending reset link',
                    detail: 'Please check your email and try again.',
                    life: 10000
                });
            });
    }

    return (
        <>
            <div className="w-full container mx-auto mt-4">
                Did you forget your password? No problem! Just enter your email below and we'll send you a link to reset it.
                <form onSubmit={(e) => {e.preventDefault(); sendEmailToBackend();}}> 
                    <div className="flex flex-col gap-y-4">
                        <label htmlFor="email">Email</label>
                        <InputText
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            className="p-inputtext p-component"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <button
                            className="p-button p-component w-50 mx-auto flex items-center justify-center"
                            >   
                            Send Password Reset Link
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default LandingPage;
