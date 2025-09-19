import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import { http } from '../../../../../../services/http';
import type { Address } from '../../../../../types/Address';
import { useToast } from '../../../../../utils/ToastProvider';
import { FloatLabel } from 'primereact/floatlabel';
import { Checkbox } from 'primereact/checkbox';

type CreatePropertyPopUpProps = {
    id: String;
    onSubmit: () => void;
};


const CreatePropertyPopUp = ({ id, onSubmit }: CreatePropertyPopUpProps) => {
    const { showToast } = useToast();

    const [ownAddress, setOwnAddress] = useState(false);
    const [showError, setShowError] = useState(false);

    const [form, setForm] = useState<{
        name: string;
        houseOwnerId?: String;
        address?: Address;
    }>({
        name: '',
        houseOwnerId: id,
        address: void 0,
    });

    const handleSubmit = async () => {
        let address;
        let body;
        if (ownAddress) {
            body = {
                name: form.name,
                address: form.address,
                houseOwner: id,
            };
            const hasRequired =
                body.address?.street &&
                body.address?.city &&
                body.address?.postCode &&
                body.address?.country &&
                body.name;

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
            address = await http.get<Address>(`/houseowners/address/${id}`);
            body = {
                name: form.name,
                address: address,
                houseOwner: id,
            };

            const hasRequired =
                body.name;

            if (!hasRequired) {
                setShowError(true);
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Please fill in a name.`,
                    life: 3000,
                });
                return;
            }
        }

        setShowError(false);


        http.post(`/properties`, body)
            .then(() => {
                onSubmit();
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The property has been created successfully.`,
                    life: 3000,
                });
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The project could not be created.`,
                    life: 3000,
                });
            });
    };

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
    return (
        <div className='flex flex-col gap-x-2'>
            <div className='flex flex-col gap-y-6'>
                <div className='flex w-full items-center gap-x-4 pt-6'>
                    <FloatLabel className='flex-grow'>
                        <InputText
                            className={`flex w-full items-center ${showError && !form.name ? 'p-invalid' : ''}`}
                            id='name'
                            name='name'
                            value={form.name}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s]/}
                            onChange={(e) =>
                                handleChange('name', e.target.value)
                            }
                            onBlur={(e) => {
                                const input = e.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChange('name', input);
                            }}
                        ></InputText>
                        <label htmlFor='name'>Name*</label>
                    </FloatLabel>
                </div>
                <div className='flex items-start gap-x-2'>
                    <Checkbox
                        inputId='addressFromHouseOwner'
                        checked={ownAddress}
                        onChange={(e) => setOwnAddress(!!e.checked)}
                    ></Checkbox>
                    <label htmlFor='addressFromHouseOwner'>
                        Use a different address (then house owner address)
                    </label>
                </div>
                {ownAddress && (
                    <>
                        <div className='flex w-full items-center gap-x-4'>
                            <FloatLabel className='w-1/2'>
                                <InputText
                                    className={`flex w-full items-center ${showError && !form.address?.street ? 'p-invalid' : ''}`}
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
                                    onBlur={(e) => {
                                        const input = e.target.value.replace(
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
                                    className='flex w-full items-center'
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
                                    onBlur={(e) => {
                                        const input = e.target.value.replace(
                                            /^\s+|\s+$/,
                                            '',
                                        );
                                        handleChange('address', input, 'extraInfo',);
                                    }}
                                />
                                <label htmlFor='extraInfo'>Extra Info</label>
                            </FloatLabel>
                        </div>
                        <div className='flex w-full items-center gap-x-4'>
                            <FloatLabel className='w-1/2'>
                                <InputText
                                    className={`flex w-full items-center ${showError && !form.address?.city ? 'p-invalid' : ''}`}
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
                                    onBlur={(e) => {
                                        const input = e.target.value.replace(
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
                                    className={`flex w-full items-center ${showError && !form.address?.postCode ? 'p-invalid' : ''}`}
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
                        <div className='flex w-full items-center gap-x-4'>
                            <FloatLabel className='w-1/2'>
                                <InputText
                                    className={`flex w-full items-center ${showError && !form.address?.country ? 'p-invalid' : ''}`}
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
                                    onBlur={(e) => {
                                        const input = e.target.value.replace(/^\s+|\s+$/, '');
                                        handleChange('address', input, 'country',);
                                    }}
                                />
                                <label htmlFor='country'>Country*</label>
                            </FloatLabel>
                        </div>
                    </>
                )}
            </div>

            <div className='flex justify-end'>
                <Button
                    className='w-fit'
                    icon='pi pi-check'
                    label='Create'
                    onClick={handleSubmit}
                ></Button>
            </div>
        </div>
    );
};

export default CreatePropertyPopUp;
