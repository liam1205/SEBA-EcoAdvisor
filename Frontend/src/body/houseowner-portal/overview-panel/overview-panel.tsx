import { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Divider } from 'primereact/divider';
import type { HouseOwner } from '../../../types/HouseOwner';
import type { EnergyConsultant } from '../../../types/EnergyConsultant';
import { ProgressSpinner } from 'primereact/progressspinner';
import { http } from '../../../../services/http';
import { useAuth } from '../../../utils/AuthProvider';
import { useNavigate } from 'react-router-dom';
import useChatStore from '../../../stores/chat-store';

const OverviewPanel = () => {
    const { user } = useAuth();
    const [houseowner, setHouseowner] = useState<HouseOwner | null>(null);
    const [energyConsultant, setEnergyConsultant] =
        useState<EnergyConsultant | null>(null);
    const navigate = useNavigate();
    const [showEnergyConsultantError, setShowEnergyConsultantError] =
        useState<boolean>(false);
    const [showHouseOwnerError, setShowHouseOwnerError] =
        useState<boolean>(false);
    const { totalUnreadCount } = useChatStore();

    const fetchConsultant = () => {
        http.get<EnergyConsultant>('/houseowner-portal/me/energyConsultant')
            .then((res) => {
                setEnergyConsultant(res);
            })
            .catch((error) => {
                setShowEnergyConsultantError(true);
                console.error('Error fetching energy consultant data:', error);
            });
    };

    const fetchHouseOwnerInfo = () => {
        http.get<HouseOwner>('/houseowner-portal/me')
            .then((res) => {
                setHouseowner(res);
            })
            .catch((error) => {
                setShowHouseOwnerError(true);
                console.error('Error fetching house owner data:', error);
            });
    };

    useEffect(() => {
        fetchConsultant();
        fetchHouseOwnerInfo();
    }, [user]);

    const progressSpinner = (
        <ProgressSpinner
            className='flex justify-center'
            style={{ width: '100px', height: '100px' }}
            strokeWidth='6'
            animationDuration='.5s'
        ></ProgressSpinner>
    );

    const loadingErrorTemplate = (
        <div className='flex h-full flex-col items-center justify-center'>
            <i className='pi pi-exclamation-triangle mb-3 text-4xl text-red-500' />
            <p className='text-lg font-semibold'>
                An error occurred while loading the data.
            </p>
        </div>
    );

    return (
        <div>
            <div className='mb-4'>
                <h1 className='text-3xl font-bold'>
                    Welcome Back {houseowner?.firstname}!
                </h1>
                <p className='text-lg'>
                    You currently have {totalUnreadCount} unread message
                    {totalUnreadCount !== 1 ? 's' : ''}.
                </p>
            </div>
            <div className='info-cards grid grid-cols-1 gap-6 md:grid-cols-2'>
                <Card className='border-rounded' title='Your Information'>
                    {houseowner ? (
                        <>
                            <div className='flex items-center gap-3'>
                                <i className='pi pi-user mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Name
                                    </p>
                                    <p className='text-md'>
                                        {houseowner.firstname}{' '}
                                        {houseowner.lastname}
                                    </p>
                                </div>
                            </div>
                            <div className='mt-3 flex items-center gap-3'>
                                <i className='pi pi-envelope mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Email
                                    </p>
                                    <p className='text-md'>
                                        {
                                            houseowner.email ??
                                                '-' /* nullish coalescing operator */
                                        }
                                    </p>
                                </div>
                            </div>
                            <div className='mt-3 flex items-center gap-3'>
                                <i className='pi pi-phone mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Phone
                                    </p>
                                    <p className='text-md'>
                                        {houseowner.phone
                                            ? houseowner.phone
                                            : '-'}
                                    </p>
                                </div>
                            </div>
                            <div className='mt-3 flex items-center gap-3'>
                                <i className='pi pi-map-marker mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Address
                                    </p>

                                    {houseowner.address?.street &&
                                    houseowner.address?.city ? (
                                        <p className='text-md'>
                                            {houseowner.address.street},{' '}
                                            {houseowner.address.city}
                                        </p>
                                    ) : (
                                        <p className='text-md'>-</p>
                                    )}

                                    {houseowner.address?.extraInfo && (
                                        <p className='text-md'>
                                            {houseowner.address.extraInfo}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : showHouseOwnerError ? (
                        loadingErrorTemplate
                    ) : (
                        progressSpinner
                    )}
                </Card>
                <Card
                    className='flex flex-col border-rounded'
                    title='Your Energy Consultant'
                    pt={{
                        body: { className: 'flex flex-col flex-1' },
                        content: {
                            className: 'flex flex-col flex-1  justify-between',
                        },
                    }}
                >
                    {energyConsultant ? (
                        <>
                            <div className='flex items-center gap-3'>
                                {energyConsultant.profile?.picture ? (
                                    <Avatar
                                        image={energyConsultant.profile.picture}
                                        size='large'
                                        shape='circle'
                                    />
                                ) : (
                                    <Avatar
                                        label={
                                            (energyConsultant.firstname
                                                ? energyConsultant.firstname[0]
                                                : 'E') +
                                            '' +
                                            (energyConsultant.lastname
                                                ? energyConsultant.lastname[0]
                                                : 'C')
                                        }
                                        size='large'
                                        shape='circle'
                                    />
                                )}
                                <p className='text-lg font-semibold'>
                                    {energyConsultant.firstname}{' '}
                                    {energyConsultant.lastname}
                                </p>
                            </div>
                            <Divider />
                            <div className='mt-3 flex items-center gap-3'>
                                <i className='pi pi-envelope mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Email
                                    </p>
                                    <p className='text-md'>
                                        {energyConsultant.email
                                            ? energyConsultant.email
                                            : '-'}
                                    </p>
                                </div>
                            </div>
                            <div className='mt-3 flex items-center gap-3'>
                                <i className='pi pi-phone mr-2 text-2xl' />
                                <div>
                                    <p className='text-md font-semibold'>
                                        Phone
                                    </p>
                                    <p className='text-md'>
                                        {energyConsultant?.profile?.phone
                                            ? energyConsultant.profile.phone
                                            : '-'}
                                    </p>
                                </div>
                            </div>
                            <div className='mt-5 flex justify-center'>
                                <Button
                                    label='Send Message'
                                    outlined
                                    icon='pi pi-comments'
                                    onClick={() =>
                                        navigate('/houseowner-portal/messages')
                                    }
                                />
                            </div>
                        </>
                    ) : showEnergyConsultantError ? (
                        loadingErrorTemplate
                    ) : (
                        progressSpinner
                    )}
                </Card>
            </div>
        </div>
    );
};

export default OverviewPanel;
