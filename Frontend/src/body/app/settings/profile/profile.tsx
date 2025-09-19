import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';
import Portrait from './portrait';
import { FloatLabel } from 'primereact/floatlabel';
import { useToast } from '../../../../utils/ToastProvider';
import { useEffect, useState } from 'react';
import type { EnergyConsultant } from '../../../../types/EnergyConsultant';
import { http } from '../../../../../services/http';
import { useAuth } from '../../../../utils/AuthProvider';

export const Profile = () => {
    const { user, setUser, isUserLoadingFromStorage } = useAuth();
    let id = user?.id;

    const [showError, setShowError] = useState(false);

    const [consultant, setConsultant] = useState<EnergyConsultant>();
    const fetchConsultant = async () => {
        try {
            const fetchedConsultant = await http.get<EnergyConsultant>(
                `/energy-consultants/single`,
            );

            setConsultant(fetchedConsultant);
        } catch (error) {
            console.error('Error fetching consultant: ', error);
        }
    };

    const { showToast } = useToast();

    const handleSubmit = async () => {
        const body = {
            firstname: consultant?.firstname,
            lastname: consultant?.lastname,
            email: consultant?.email,
            street: consultant?.address?.street,
            extra: consultant?.address?.extraInfo,
            postcode: consultant?.address?.postCode,
            city: consultant?.address?.city,
        };

        const hasRequired = body?.firstname && body?.lastname && body?.email;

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

        await http
            .put<EnergyConsultant>(`/energy-consultants/profile`, body)
            .then((updatedConsultant) => {
                setConsultant(updatedConsultant);
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The personal information have been updated successfully.`,
                    life: 3000,
                });
                setUser((prev) => ({
                    ...prev!,
                    firstname: updatedConsultant.firstname!,
                    lastname: updatedConsultant.lastname!,
                    email: updatedConsultant.email!,
                }));
            })
            .catch((error) => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `There has been an error.`,
                    life: 3000,
                });
                console.error('Error: ', error);
            });
    };

    const handleChangeInformation = (key: string, value: string) => {
        setConsultant((prev) => ({
            ...prev!,
            [key]: value,
        }));
    };

    const handleChangeInformationAddress = (key: string, value: string) => {
        setConsultant((prev) => ({
            ...prev!,
            address: {
                ...prev!.address,
                [key]: value as string,
            },
        }));
    };

    useEffect(() => {
        id = user?.id;
        fetchConsultant();
    }, [isUserLoadingFromStorage]);

    return (
        <div className='card flex justify-center'>
            <div className='mt-2 flex w-1/2 flex-col gap-y-8'>
                <h1 className='text-2xl font-bold'>Personal Information</h1>
                <div className='flex flex-row gap-x-4'>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.firstname || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                            id='firstName'
                            className={`h-10 w-full ${showError && !consultant?.firstname ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                handleChangeInformation(
                                    'firstname',
                                    element.target.value,
                                );
                            }}
                        />
                        <label htmlFor='firstName'>First Name*</label>
                    </FloatLabel>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.lastname || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                            id='lastName'
                            className={`h-10 w-full ${showError && !consultant?.lastname ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                handleChangeInformation(
                                    'lastname',
                                    element.target.value,
                                );
                            }}
                        />
                        <label htmlFor='lastName'>Last Name*</label>
                    </FloatLabel>
                </div>
                <div className='flex flex-row gap-x-4'>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.email || ''}
                            keyfilter='email'
                            id='email'
                            className={`h-10 w-full ${showError && !consultant?.email ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                handleChangeInformation(
                                    'email',
                                    element.target.value,
                                );
                            }}
                        />
                        <label htmlFor='email'>E-Mail*</label>
                    </FloatLabel>
                    <div className='w-1/2'> </div>
                </div>
                <div className='flex flex-row gap-x-4'>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.address?.street || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.]/}
                            id='street'
                            className='h-10 w-full'
                            onChange={(element) => {
                                handleChangeInformationAddress(
                                    'street',
                                    element.target.value,
                                );
                            }}
                            onBlur={(element) => {
                                const input = element.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChangeInformationAddress('street', input);
                            }}
                        />
                        <label htmlFor='street'>Street</label>
                    </FloatLabel>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.address?.extraInfo || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                            id='extraInfo'
                            className='h-10 w-full'
                            onChange={(element) => {
                                handleChangeInformationAddress(
                                    'extraInfo',
                                    element.target.value,
                                );
                            }}
                            onBlur={(element) => {
                                const input = element.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChangeInformationAddress(
                                    'extraInfo',
                                    input,
                                );
                            }}
                        />
                        <label htmlFor='extraInfo'>Extra Info</label>
                    </FloatLabel>
                </div>
                <div className='flex flex-row gap-x-4'>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.address?.postCode || ''}
                            keyfilter='pint'
                            id='postCode'
                            className='h-10 w-full'
                            onChange={(element) => {
                                handleChangeInformationAddress(
                                    'postCode',
                                    element.target.value,
                                );
                            }}
                        />
                        <label htmlFor='postCode'>Postcode</label>
                    </FloatLabel>
                    <FloatLabel className='w-1/2'>
                        <InputText
                            value={consultant?.address?.city || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ\s.'-]/}
                            id='city'
                            className='h-10 w-full'
                            onChange={(element) => {
                                handleChangeInformationAddress(
                                    'city',
                                    element.target.value,
                                );
                            }}
                            onBlur={(element) => {
                                const input = element.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChangeInformationAddress('city', input);
                            }}
                        />
                        <label htmlFor='city'>City</label>
                    </FloatLabel>
                </div>
                <div className='flex justify-end'>
                    <div className='flex justify-end'>
                        <Button
                            icon='pi pi-check'
                            label='Save Changes'
                            className='h-10'
                            onClick={() => handleSubmit()}
                        ></Button>
                    </div>
                </div>
            </div>
            <Divider layout='vertical' />
            <div className='w-1/2 justify-center'>
                <Portrait></Portrait>
            </div>
        </div>
    );
};
