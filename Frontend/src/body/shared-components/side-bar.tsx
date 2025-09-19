import { Menu } from 'primereact/menu';
import Logo from '../../assets/logo/logo';
import { Avatar } from 'primereact/avatar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../utils/AuthProvider';
import { Button } from 'primereact/button';
import React, { useState } from 'react';
import type { MenuItem } from 'primereact/menuitem';

type SideBarProperties = {
    menuItems: MenuItem[];
    collapsedMenuItems: MenuItem[];
    homeRoute: string;
    profile: boolean;
};

const SideBar: React.FC<SideBarProperties> = ({
    menuItems,
    collapsedMenuItems,
    homeRoute,
    profile,
}) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isSideBarCollapsed, setIsSideBarCollapsed] = useState(false);

    const handleLogout = () => {
        navigate('/logout');
    };

    const handleCollapseSideBar = () => {
        setIsSideBarCollapsed((currentValue) => {
            return !currentValue;
        });
    };

    return (
        <>
            <div className='flex h-full w-fit flex-col justify-center bg-white'>
                {!isSideBarCollapsed ? (
                    <>
                        <div className='flex items-center gap-5 pr-2'>
                            <div
                                className='mt-2 mb-2 flex justify-center'
                                onClick={() => navigate(homeRoute)}
                            >
                                <Logo></Logo>
                            </div>
                            <Button
                                className='w-3'
                                onClick={handleCollapseSideBar}
                                icon='pi pi-chevron-left'
                                text
                            ></Button>
                        </div>
                        <div className='flex h-full flex-col justify-between'>
                            <Menu
                                model={menuItems}
                                className='w-full border-0'
                            />
                            <div>
                                <div className=''>
                                    <Button
                                        icon='pi pi-sign-out'
                                        className='w-full'
                                        label='Sign Out'
                                        onClick={() => handleLogout()}
                                    ></Button>
                                </div>
                                <div
                                    className={`profile m-3 flex w-fit items-center gap-x-2 ${profile ? 'cursor-pointer' : ''}`}
                                    {...(profile
                                        ? {
                                              onClick: () =>
                                                  navigate(
                                                      `${homeRoute}/profile`,
                                                  ),
                                          }
                                        : {})}
                                >
                                    <Avatar
                                        icon='pi pi-user'
                                        shape='circle'
                                        style={{
                                            backgroundColor:
                                                'var(--primary-color)',
                                            color: 'white',
                                        }}
                                    />
                                    <p className='text-base font-bold'>
                                        {`${user?.firstname} ${user?.lastname}`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className='mt-2 grid grid-flow-col grid-cols-6 pr-2'>
                            <div
                                className='text-green col-span-5 mt-2 mb-2 cursor-pointer justify-self-center'
                                onClick={() => navigate(homeRoute)}
                            >
                                <svg
                                    width='24'
                                    height='24'
                                    viewBox='0 0 36 36'
                                    fill='ffffff'
                                    xmlns='http://www.w3.org/2000/svg'
                                >
                                    <path
                                        d='M4.84375 30.4514C3.33021 28.8889 2.14444 27.0833 1.28646 25.0347C0.428819 22.9861 0 20.8854 0 18.7326C0 16.1979 0.442708 13.8802 1.32812 11.7795C2.21354 9.67882 3.54167 7.74306 5.3125 5.97222C6.52778 4.75694 8.03819 3.73264 9.84375 2.89931C11.6493 2.06597 13.776 1.41493 16.224 0.946181C18.6719 0.477431 21.441 0.182292 24.5312 0.0607639C27.6215 -0.0607639 31.059 0 34.8438 0.243056C35.1215 3.99306 35.217 7.42188 35.1302 10.5295C35.0434 13.6372 34.7656 16.428 34.2969 18.9019C33.8281 21.3759 33.1684 23.5384 32.3177 25.3894C31.467 27.2408 30.4167 28.7892 29.1667 30.0347C27.3958 31.8056 25.4861 33.1424 23.4375 34.0451C21.3889 34.9479 19.2014 35.3993 16.875 35.3993C14.4792 35.3993 12.283 34.9913 10.2865 34.1754C8.28993 33.3594 6.47569 32.1181 4.84375 30.4514ZM10.2083 30.4514C11.0764 31.0417 12.0833 31.4931 13.2292 31.8056C14.375 32.1181 15.5889 32.2743 16.8708 32.2743C18.7139 32.2743 20.5035 31.8924 22.2396 31.1285C23.9757 30.3646 25.5556 29.2535 26.9792 27.7951C27.9167 26.8576 28.7153 25.6337 29.375 24.1233C30.0347 22.6128 30.5729 20.8247 30.9896 18.7587C31.4062 16.6927 31.684 14.3576 31.8229 11.7535C31.9618 9.14931 31.9618 6.28472 31.8229 3.15972C28.559 3.09028 25.6337 3.13368 23.0469 3.28993C20.4601 3.44618 18.1771 3.73264 16.1979 4.14931C14.2187 4.56597 12.5174 5.09549 11.0938 5.73785C9.67014 6.38021 8.50694 7.17014 7.60417 8.10764C6.14583 9.60069 5.03472 11.1806 4.27083 12.8472C3.50694 14.5139 3.125 16.2153 3.125 17.9514C3.125 19.6181 3.4809 21.3628 4.19271 23.1858C4.90451 25.0087 5.78125 26.4757 6.82292 27.5868C8.66319 24.184 10.8681 21.1285 13.4375 18.4201C16.0069 15.7118 18.7326 13.5764 21.6146 12.0139C18.5937 14.6181 16.1458 17.4392 14.2708 20.4774C12.3958 23.5156 11.0417 26.8403 10.2083 30.4514Z'
                                        fill='currentColor'
                                    />
                                </svg>
                            </div>
                            <Button
                                className='w-3'
                                onClick={handleCollapseSideBar}
                                icon='pi pi-chevron-right'
                                text
                            ></Button>
                        </div>
                        <div className='flex h-full flex-col justify-between'>
                            <Menu
                                model={collapsedMenuItems}
                                className='w-full border-0'
                            />
                            <div className='flex flex-col items-center gap-3'>
                                <Button
                                    icon='pi pi-sign-out'
                                    className='h-9 w-9'
                                    onClick={() => handleLogout()}
                                ></Button>
                                <Avatar
                                    size='large'
                                    className={`mb-3 ${profile ? 'cursor-pointer' : ''} h-9 w-9 text-lg`}
                                    shape='circle'
                                    style={{
                                        backgroundColor: 'var(--primary-color)',
                                        color: 'white',
                                    }}
                                    label={`${user?.firstname?.[0]}${user?.lastname?.[0]}`}
                                    {...(profile
                                        ? {
                                              onClick: () =>
                                                  navigate(
                                                      `${homeRoute}/profile`,
                                                  ),
                                          }
                                        : {})}
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

export default SideBar;
