import { Menubar } from 'primereact/menubar';
import Logo from '../../../assets/logo/logo.tsx';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import LoginPopup from '../../components/login-popup.tsx';
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';

const Menu = () => {
    const navigate = useNavigate();

    const location = useLocation();

    const [showLoginPopup, setShowLoginPopup] = useState(false);

    const items = [
        {
            label: 'Our Team',
            icon: 'pi pi-users',
            command: () => {
                navigate('/team');
            },
        },
        {
            label: 'Contact',
            icon: 'pi pi-phone',
            command: () => {
                navigate('/contact');
            },
        },
    ];

    useEffect(() => {
        if (location.hash === '#login') {
            setShowLoginPopup(true);
        } else {
            setShowLoginPopup(false);
        }

        if (location.hash === '#register') {
            setShowLoginPopup(true);
        }
    }, [location]);

    const start = (
        <div
            onClick={() => {
                navigate('/');
            }}
        >
            <Logo></Logo>
        </div>
    );

    return (
        <div className='w-full gap-x-2'>
            <Menubar className='flex gap-x-4' model={items} start={start} />

            {showLoginPopup && (
                <LoginPopup
                    onLoginPopupClose={() => setShowLoginPopup(false)}
                />
            )}
        </div>
    );
};

export default Menu;
