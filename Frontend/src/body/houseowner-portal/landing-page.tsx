import { useEffect, useState } from 'react';
import SideBar from '../shared-components/side-bar';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import useChatStore from '../../stores/chat-store';

const LandingPage = ({}) => {
    const navigate = useNavigate();
    const { totalUnreadCount } = useChatStore();
    const location = useLocation();
    const [activeItem, setActiveItem] = useState('');

    const menuItems = [
        {
            label: 'Dashboard',
            icon: 'pi pi-th-large',
            command: () => {
                navigate('/houseowner-portal/dashboard');
            },
            className: activeItem === 'dashboard' ? 'p-focus' : '',
        },
        {
            label: 'Properties',
            icon: 'pi pi-home',
            command: () => {
                navigate('/houseowner-portal/properties');
            },
            className: activeItem === 'properties' || activeItem === 'property' ? 'p-focus' : '',
        },
        {
            label: 'Projects',
            icon: 'pi pi-briefcase',
            command: () => {
                navigate('/houseowner-portal/projects');
            },
            className: activeItem === 'projects' ? 'p-focus' : '',
        },
        {
            label:
                totalUnreadCount > 0
                    ? `Messages • ${totalUnreadCount}`
                    : 'Messages',
            icon: 'pi pi-comments',
            command: () => {
                navigate('/houseowner-portal/messages');
            },
            className: activeItem === 'messages' ? 'p-focus' : '',
        },
    ];

    const collapsedMenuItems = menuItems.map(({ label, ...rest }) => rest);

    useEffect(() => {
        const options = [
            'dashboard',
            'properties',
            'property',
            'projects',
            'messages',
        ];
        const url = location.pathname.split('/');

        const index = options.findIndex((opt) => url.includes(opt));

        setActiveItem(options[index]);
    }, [location]);

    return (
        <div className='flex h-full p-2'>
            <div className='h-full'>
                <SideBar
                    menuItems={menuItems}
                    collapsedMenuItems={collapsedMenuItems}
                    homeRoute='/houseowner-portal'
                    profile={true}
                ></SideBar>
            </div>
            <div className='h-full flex-1 overflow-y-auto p-2'>
                <Outlet></Outlet>
            </div>
        </div>
    );
};

export default LandingPage;
