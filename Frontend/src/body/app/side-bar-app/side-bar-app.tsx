import { useNavigate } from 'react-router-dom';
import SideBar from '../../shared-components/side-bar';
import useChatStore from '../../../stores/chat-store';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

const SideBarApp = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { totalUnreadCount } = useChatStore();
    const [activeItem, setActiveItem] = useState('');

    const menuItems = [
        {
            label: 'Dashboard',
            icon: 'pi pi-th-large',
            command: () => {
                navigate('/app/dashboard');
            },
            className: activeItem === 'dashboard' ? 'p-focus' : '',
        },
        {
            label: 'Lead',
            icon: 'pi pi-search',
            command: () => {
                navigate('/app/lead');
            },
            className: activeItem === 'lead' ? 'p-focus' : '',
        },
        {
            label: 'Customer',
            icon: 'pi pi-users',
            command: () => {
                navigate('/app/customer');
            },
            className: activeItem === 'customer' ? 'p-focus' : '',
        },
        {
            label: 'Property',
            icon: 'pi pi-home',
            command: () => {
                navigate('/app/property');
            },
            className: activeItem === 'property' ? 'p-focus' : '',
        },
        {
            label:
                totalUnreadCount > 0
                    ? `Messages • ${totalUnreadCount}`
                    : 'Messages',
            icon: 'pi pi-comments',
            command: () => {
                navigate('/app/messages');
            },
            className: activeItem === 'messages' ? 'p-focus' : '',
        },
    ];

    const collapsedMenuItems = menuItems.map(({ label, ...rest }) => rest);

    useEffect(() => {
        const options = [
            'messages',
            'dashboard',
            'property',
            'customer',
            'lead',
        ];
        const url = location.pathname.split('/');

        const index = options.findIndex((opt) => url.includes(opt));

        setActiveItem(options[index]);
    }, [location]);

    return (
        <SideBar
            menuItems={menuItems}
            collapsedMenuItems={collapsedMenuItems}
            homeRoute='/app'
            profile
        ></SideBar>
    );
};

export default SideBarApp;
