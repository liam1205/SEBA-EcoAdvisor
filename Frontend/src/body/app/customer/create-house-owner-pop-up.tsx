import { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { http } from '../../../../services/http';
import { useToast } from '../../../utils/ToastProvider';
import { FloatLabel } from 'primereact/floatlabel';
import useChatStore from '../../../stores/chat-store';
import type { HouseOwner } from '../../../types/HouseOwner';

type CreateHouseOwnerPopUpProps = {
    onSubmit: () => void;
};

export const CreateHouseOwnerPopUp = ({
    onSubmit,
}: CreateHouseOwnerPopUpProps) => {

    const { showToast } = useToast();
    const { addUserToChatOverviews } = useChatStore();

    const [form, setForm] = useState({
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        address: {
            street: '',
            city: '',
            postCode: '',
            country: '',
            extraInfo: '',
            location: { latitude: 0, longitude: 0 },
        },
    });

    const handleChange = (field: string, value: any) => {
        setForm((prev) => {
            if (field.startsWith('address.')) {
                const key = field.split('.')[1];
                return { ...prev, address: { ...prev.address, [key]: value } };
            }
            return { ...prev, [field]: value };
        });
    };

    const [showError, setShowError] = useState(false);

    const handleSubmit = () => {
        const { firstname, lastname, address, email } = form;
        const hasRequired =
            address.street &&
            address.city &&
            address.postCode &&
            address.country &&
            email &&
            firstname &&
            lastname;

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

        http.post<HouseOwner>('/houseowners', {
            firstname: form.firstname,
            lastname: form.lastname,
            phone: form.phone,
            email: form.email,
            address: form.address,
            status: 'inactive',
        }).then((res) => {
            onSubmit();
            showToast({
                severity: 'success',
                summary: 'Success!',
                detail: `The house owner has been created.`,
                life: 3000,
            });
            addUserToChatOverviews(res._id, res.firstname, res.lastname);
        }).catch((error) => {
            showToast({
                severity: 'error',
                summary: 'Error!',
                detail: `${error.message}`,
                life: 3000,
            });
        });
    };

    return (
        <div className='flex flex-col gap-y-8 pt-6'>
            <div className='flex gap-x-4'>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.firstname ? 'p-invalid' : ''}`}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                        id='firstname'
                        value={form.firstname || ''}
                        onChange={(e) =>
                            handleChange('firstname', e.target.value)
                        }
                    />
                    <label htmlFor='firstname'>Firstname*</label>
                </FloatLabel>

                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.lastname ? 'p-invalid' : ''}`}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                        id='lastname'
                        value={form.lastname || ''}
                        onChange={(e) =>
                            handleChange('lastname', e.target.value)
                        }
                    />
                    <label htmlFor='lastname'>Lastname*</label>
                </FloatLabel>
            </div>

            <div className='flex gap-x-4'>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.address?.street ? 'p-invalid' : ''}`}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.]/}
                        id='street'
                        value={form.address?.street || ''}
                        onChange={(e) =>
                            handleChange('address.street', e.target.value)
                        }
                        onBlur={(e) => {
                            const input = e.target.value.replace(
                                /^\s+|\s+$/,
                                '',
                            );
                            handleChange('address.street', input);
                        }}
                    />
                    <label htmlFor='street'>Street*</label>
                </FloatLabel>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full`}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                        id='extraInfo'
                        value={form.address?.extraInfo || ''}
                        onChange={(e) =>
                            handleChange('address.extraInfo', e.target.value)
                        }
                        onBlur={(e) => {
                            const input = e.target.value.replace(
                                /^\s+|\s+$/,
                                '',
                            );
                            handleChange('address.extraInfo', input);
                        }}
                    />
                    <label htmlFor='extraInfo'>Extra Info</label>
                </FloatLabel>
            </div>
            <div className='flex gap-x-4'>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.address?.postCode ? 'p-invalid' : ''}`}
                        keyfilter='pint'
                        id='postCode'
                        value={form.address?.postCode || ''}
                        onChange={(e) =>
                            handleChange('address.postCode', e.target.value)
                        }
                    />
                    <label htmlFor='postCode'>Postcode*</label>
                </FloatLabel>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.address?.city ? 'p-invalid' : ''}`}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ\s.'-]/}
                        id='city'
                        value={form.address?.city || ''}
                        onChange={(e) =>
                            handleChange('address.city', e.target.value)
                        }
                        onBlur={(e) => {
                            const input = e.target.value.replace(
                                /^\s+|\s+$/,
                                '',
                            );
                            handleChange('address.city', input);
                        }}
                    />
                    <label htmlFor='city'>City*</label>
                </FloatLabel>
            </div>
            <FloatLabel className='w-full'>
                <InputText
                    className={`w-full ${showError && !form.address?.country ? 'p-invalid' : ''}`}
                    keyfilter={/[a-zA-ZäöüßÄÖÜ\s'-]/}
                    id='country'
                    value={form.address?.country || ''}
                    onChange={(e) =>
                        handleChange('address.country', e.target.value)
                    }
                    onBlur={(e) => {
                        const input = e.target.value.replace(/^\s+|\s+$/, '');
                        handleChange('address.country', input);
                    }}
                />
                <label htmlFor='country'>Country*</label>
            </FloatLabel>

            <div className='flex gap-x-4'>
                <FloatLabel className='w-1/2'>
                    <InputText
                        className={`w-full ${showError && !form.email ? 'p-invalid' : ''}`}
                        keyfilter='email'
                        id='email'
                        type='email'
                        value={form.email || ''}
                        onChange={(e) => handleChange('email', e.target.value)}
                    />
                    <label htmlFor='email'>E-Mail*</label>
                </FloatLabel>

                <FloatLabel className='w-1/2'>
                    <InputText
                        className='w-full'
                        keyfilter={/[0-9+\-()\s]/}
                        id='phone'
                        value={form.phone || ''}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        onBlur={(element) => {
                            const input = element.target.value.replace(
                                /^\s+|\s+$/,
                                '',
                            );
                            handleChange('phone', input);
                        }}
                    />
                    <label htmlFor='phone'>Phone</label>
                </FloatLabel>
            </div>

            <div className='flex justify-end gap-x-4'>
                <Button
                    icon='pi pi-check'
                    label='Create'
                    onClick={handleSubmit}
                />
            </div>
        </div>
    );
};
