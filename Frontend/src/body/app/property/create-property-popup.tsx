import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import type { Address } from '../../../types/Address';
import { FloatLabel } from 'primereact/floatlabel';
import type { HouseOwner } from '../../../types/HouseOwner';
import { Dropdown } from 'primereact/dropdown';
import { http } from '../../../../services/http';
import { Checkbox } from 'primereact/checkbox';
import { useToast } from '../../../utils/ToastProvider';

type CreatePropertyPopUpProps = {
    onSubmit: () => void;
};

const CreatePropertyPopUp = ({ onSubmit }: CreatePropertyPopUpProps) => {
    const { showToast } = useToast();

    const [houseOwners, setHouseOwners] = useState<HouseOwner[]>([]);
    const [addressFromHouseOwner, setAddressFromHouseOwner] = useState(true);

    const [showError, setShowError] = useState(false);

    const fetchHouseOwners = async () => {
        try {
            const houseOwners = await http.get<HouseOwner[]>('/houseowners');
            setHouseOwners(houseOwners);
        } catch (error) {
            console.error('Error fetching house owners:', error);
        }
    };

    const [form, setForm] = useState<{
        name: string;
        houseOwner?: HouseOwner;
        address?: Address;
    }>({
        name: '',
        houseOwner: void 0,
        address: void 0,
    });
    const handleChange = (
        key:
            | 'name'
            | 'houseOwner'
            | 'address'
            | 'houseOwnerField'
            | 'addressField',
        value: any,
        field?: string,
    ) => {
        if (key === 'houseOwner') {
            // strict and non-strict equality check
            setForm((prev) => ({
                ...prev, // spread operator
                houseOwner: value,
            }));
        } else if (key === 'address' && field) {
            setForm((prev) => ({
                ...prev,
                address: {
                    ...prev.address,
                    [field]: value,
                },
            }));
        } else {
            setForm((prev) => ({
                ...prev,
                [key]: value,
            }));
        }
    };

    const handleSubmit = async () => {

        if (!addressFromHouseOwner) {
            const hasRequired =
                form.name &&
                form.houseOwner &&
                form.address?.street &&
                form.address?.city &&
                form.address?.postCode &&
                form.address?.country;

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
        } else {
            const hasRequired =
                form.name &&
                form.houseOwner;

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
        }

        setShowError(false);

        // Determine which address to use
        const addressToUse = addressFromHouseOwner
            ? form.houseOwner?.address
            : form.address;

        const body = {
            name: form.name,
            address: addressToUse,
            houseOwner: form.houseOwner!._id,
        };


        try {
            const response = await http.post('/properties', body);
            if (response) {
                onSubmit();
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The property has been created successfully.`,
                    life: 3000,
                });
            }
        } catch (error) {
            showToast({
                severity: 'error',
                summary: 'Error!',
                detail: `The property could not be created.`,
                life: 3000,
            });
            console.error('Error creating property:', error);
        }
    };

    useEffect(() => {
        fetchHouseOwners();
    }, []);
    return (
        <div className='flex w-full flex-col gap-y-2 pt-5'>
            <div className='mb-4 flex w-full items-center gap-x-4'>
                <FloatLabel className='w-1/2'>
                    <InputText
                        required
                        className={`flex h-10 w-full items-center ${showError && !form.name ? 'p-invalid' : ''}`}
                        id='name'
                        value={form.name || ''}
                        keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s]/}
                        onChange={(e) => handleChange('name', e.target.value)}
                        onBlur={(element) => {
                            const input = element.target.value.replace(
                                /^\s+|\s+$/,
                                '',
                            );
                            handleChange('name', input);
                        }}
                    />
                    <label htmlFor='name'>Name*</label>
                </FloatLabel>
                {/* House Owner drop down */}
                <FloatLabel className='w-1/2'>
                    <Dropdown
                        className={`flex h-10 w-full items-center ${showError && !form.name ? 'p-invalid' : ''}`}
                        id='houseOwner'
                        value={form.houseOwner || null}
                        options={houseOwners}
                        optionLabel='fullName'
                        itemTemplate={(option) =>
                            option
                                ? `${option.firstname} ${option.lastname}`
                                : ''
                        }
                        valueTemplate={(option) =>
                            option
                                ? `${option.firstname} ${option.lastname}`
                                : ''
                        }
                        onChange={(e) => handleChange('houseOwner', e.value)}
                    />
                    <label htmlFor='houseOwner'>House Owner*</label>
                </FloatLabel>
            </div>
            <div className='mb-4 flex items-start gap-x-2'>
                <Checkbox
                    inputId='addressFromHouseOwner'
                    checked={addressFromHouseOwner}
                    onChange={(e) => setAddressFromHouseOwner(!!e.checked)}
                ></Checkbox>
                <label htmlFor='addressFromHouseOwner'>
                    Use address from house owner
                </label>
            </div>
            {!addressFromHouseOwner && (
                <>
                    <div className='mb-4 flex w-full items-center gap-x-4'>
                        <FloatLabel className='w-1/2'>
                            <InputText
                                className={`flex h-10 w-full items-center ${showError && !form.address?.street ? 'p-invalid' : ''}`}
                                id='street'
                                value={form.address?.street || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.]/}
                                onChange={(e) =>
                                    handleChange(
                                        'address',
                                        e.target.value,
                                        'street',
                                    )
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChange('address', input, 'street',);
                                }}
                            />
                            <label htmlFor='street'>Street*</label>
                        </FloatLabel>
                        <FloatLabel className='w-1/2'>
                            <InputText
                                className='flex h-10 w-full items-center'
                                id='extraInfo'
                                value={form.address?.extraInfo || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                                onChange={(e) =>
                                    handleChange(
                                        'address',
                                        e.target.value,
                                        'extraInfo',
                                    )
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChange('address', input, 'extraInfo',);
                                }}
                            />
                            <label htmlFor='extraInfo'>Extra Info</label>
                        </FloatLabel>
                    </div>
                    <div className='mb-4 flex w-full items-center gap-x-4'>
                        <FloatLabel className='w-1/2'>
                            <InputText
                                className={`flex h-10 w-full items-center ${showError && !form.address?.city ? 'p-invalid' : ''}`}
                                id='city'
                                value={form.address?.city || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s.'-]/}
                                onChange={(e) =>
                                    handleChange(
                                        'address',
                                        e.target.value,
                                        'city',
                                    )
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChange('address', input, 'city',);
                                }}
                            />
                            <label htmlFor='city'>City*</label>
                        </FloatLabel>
                        <FloatLabel className='w-1/2'>
                            <InputText
                                className={`flex h-10 w-full items-center ${showError && !form.address?.postCode ? 'p-invalid' : ''}`}
                                id='postCode'
                                value={form.address?.postCode || ''}
                                keyfilter='pint'
                                onChange={(e) =>
                                    handleChange(
                                        'address',
                                        e.target.value,
                                        'postCode',
                                    )
                                }
                            />
                            <label htmlFor='postCode'>Postal Code*</label>
                        </FloatLabel>
                    </div>
                    <div className='mb-4 flex w-full items-center gap-x-4'>
                        <FloatLabel className='w-1/2'>
                            <InputText
                                className={`flex h-10 w-full items-center ${showError && !form.address?.country ? 'p-invalid' : ''}`}
                                id='country'
                                value={form.address?.country || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s'-]/}
                                onChange={(e) =>
                                    handleChange(
                                        'address',
                                        e.target.value,
                                        'country',
                                    )
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChange('address', input, 'country',);
                                }}
                            />
                            <label htmlFor='country'>Country*</label>
                        </FloatLabel>
                        <div className='w-1/2'></div>
                    </div>
                </>
            )}
            <div className='flex justify-end'>
                <Button
                    className='h-10'
                    label='Create'
                    icon='pi pi-check'
                    onClick={handleSubmit}
                />
            </div>
        </div>
    );
};

export default CreatePropertyPopUp;
