import { useEffect, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import { ConfirmPopup } from 'primereact/confirmpopup';
import { http } from '../../../../../../services/http';
import { useToast } from '../../../../../utils/ToastProvider';
import { FloatLabel } from 'primereact/floatlabel';
import { ToggleButton } from 'primereact/togglebutton';
import type { HouseOwner } from '../../../../../types/HouseOwner';
import useChatStore from '../../../../../stores/chat-store';

type CustomerInformationProps = {
    id: string;
};

const CustomerInformation = ({ id }: CustomerInformationProps) => {
    const { showToast } = useToast();
    const { removeUserFromChatOverviews } = useChatStore();

    const navigate = useNavigate();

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
        },
        status: '',
    });
    const [showError, setShowError] = useState(false);

    const fetchCustomerData = async () => {
        try {
            const data = await http.get<HouseOwner>(`/houseowners/${id}`);
            setForm({
                firstname: data.firstname,
                lastname: data.lastname,
                email: data.email,
                phone: data.phone,
                status: data.status,
                address: {
                    street: data.address.street ?? '',
                    city: data.address.city ?? '',
                    postCode: data.address.postCode ?? '',
                    country: data.address.country ?? '',
                    extraInfo: data.address.extraInfo ?? '',
                },
            });
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchCustomerData();
    }, []);

    const handleChange = (key: string, value: string) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    type Form = typeof form;

    const handleChangeAddress = <K extends keyof Form['address']>(
        key: K,
        value: string,
    ) => {
        setForm((prev) => ({
            ...prev,
            address: {
                ...prev.address,
                [key]: value,
            },
        }));
    };

    // SUBMIT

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

        const body: Partial<HouseOwner> = {
            status: form.status,
            email: form.email,
            firstname: form.firstname,
            lastname: form.lastname,
            phone: form.phone,
            address: {
                street: form.address.street,
                city: form.address.city,
                postCode: form.address.postCode,
                country: form.address.country,
                extraInfo: form.address.extraInfo,
            },
        };

        http.put(`/houseowners/${id}`, body)
            .then(() => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The provided information have been saved successfully.`,
                    life: 3000,
                });
            })
            .catch((e) => {
                console.error(e);
            });
    };

    // DELETE CUSTOMER

    const deleteButton = useRef(null);

    const [deletePopupVisible, setDeletePopupVisible] = useState(false);

    const accept = () => {
        handleDelete();
    };

    const reject = async () => {};

    const handleDelete = async () => {
        const deleted = await http.delete(`/houseowners/${id}`);

        if (deleted) {
            navigate(`/app/customer`);
            removeUserFromChatOverviews(id);
        }
    };

    return (
        <>
            <div className='flex justify-between pb-4'>
                <Button
                    outlined
                    className='h-10'
                    icon='pi pi-arrow-left'
                    onClick={() => navigate('/app/customer')}
                ></Button>
            </div>
            <div className='flex justify-center'>
                <div className='flex w-fit flex-col justify-start gap-y-8'>
                    <div className='flex w-fit flex-col justify-start'>
                        <p className='pt-1 pb-1 pl-3 text-xs text-gray-500'>
                            Status:
                        </p>
                        <ToggleButton
                            id='status'
                            className={
                                form.status === 'active'
                                    ? 'custom-togglebutton-green'
                                    : form.status === 'inactive'
                                      ? 'custom-togglebutton-red'
                                      : ''
                            }
                            checked={form.status === 'active' ? true : false}
                            onChange={(e) => {
                                handleChange(
                                    'status',
                                    e.value ? 'active' : 'inactive',
                                );
                            }}
                            onLabel='Active'
                            offLabel='Inactive'
                        ></ToggleButton>
                    </div>
                    <div className='flex justify-baseline gap-x-4'>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.firstname ? 'p-invalid' : ''}`}
                                value={form.firstname || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                                id='firstname'
                                onChange={(e) =>
                                    handleChange('firstname', e.target.value)
                                }
                            />
                            <label htmlFor='firstname'>First Name*</label>
                        </FloatLabel>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.lastname ? 'p-invalid' : ''}`}
                                id='lastname'
                                keyfilter={/[a-zA-ZäöüßÄÖÜ-]/}
                                value={form.lastname || ''}
                                onChange={(e) =>
                                    handleChange('lastname', e.target.value)
                                }
                            />
                            <label htmlFor='lastname'>Last Name</label>
                        </FloatLabel>
                    </div>

                    <div className='flex justify-baseline gap-x-4'>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.address?.street ? 'p-invalid' : ''}`}
                                id='street'
                                value={form.address.street || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.]/}
                                onChange={(e) =>
                                    handleChangeAddress(
                                        'street',
                                        e.target.value,
                                    )
                                }
                                onBlur={(e) => {
                                    const input = e.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChangeAddress('street', input);
                                }}
                            />
                            <label htmlFor='street'>Street*</label>
                        </FloatLabel>
                        <FloatLabel>
                            <InputText
                                id='extraInfo'
                                value={form.address.extraInfo || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                                onChange={(e) =>
                                    handleChangeAddress(
                                        'extraInfo',
                                        e.target.value,
                                    )
                                }
                                onBlur={(e) => {
                                    const input = e.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChangeAddress('extraInfo', input);
                                }}
                            />
                            <label htmlFor='extraInfo'>Extra Info</label>
                        </FloatLabel>
                    </div>
                    <div className='flex justify-baseline gap-x-4'>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.address?.postCode ? 'p-invalid' : ''}`}
                                id='postCode'
                                value={form.address.postCode || ''}
                                keyfilter='pint'
                                onChange={(e) =>
                                    handleChangeAddress(
                                        'postCode',
                                        e.target.value,
                                    )
                                }
                            />
                            <label htmlFor='postCode'>Postcode*</label>
                        </FloatLabel>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.address?.city ? 'p-invalid' : ''}`}
                                id='city'
                                value={form.address.city || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s.'-]/}
                                onChange={(e) =>
                                    handleChangeAddress('city', e.target.value)
                                }
                                onBlur={(e) => {
                                    const input = e.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChangeAddress('city', input);
                                }}
                            />
                            <label htmlFor='city'>City*</label>
                        </FloatLabel>
                    </div>
                    <div className='flex justify-baseline gap-x-4'>
                        <FloatLabel className='flex justify-baseline gap-x-4'>
                            <InputText
                                className={`w-full ${showError && !form.address?.country ? 'p-invalid' : ''}`}
                                id='country'
                                value={form.address.country || ''}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s'-]/}
                                onChange={(e) =>
                                    handleChangeAddress(
                                        'country',
                                        e.target.value,
                                    )
                                }
                                onBlur={(e) => {
                                    const input = e.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChangeAddress('country', input);
                                }}
                            />
                            <label htmlFor='country'>Country*</label>
                        </FloatLabel>
                    </div>

                    <div className='flex justify-baseline gap-x-4'>
                        <FloatLabel>
                            <InputText
                                className={`w-full ${showError && !form.email ? 'p-invalid' : ''}`}
                                id='email'
                                type='email'
                                value={form.email || ''}
                                keyfilter='email'
                                onChange={(e) =>
                                    handleChange('email', e.target.value)
                                }
                            />
                            <label htmlFor='email'>Email*</label>
                        </FloatLabel>

                        <FloatLabel className='flex justify-baseline gap-x-4'>
                            <InputText
                                id='phone'
                                value={form.phone || ''}
                                keyfilter={/[0-9+\-()\s]/}
                                onChange={(e) =>
                                    handleChange('phone', e.target.value)
                                }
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
                    <div className='flex justify-between gap-x-4'>
                        <Button
                            ref={deleteButton}
                            icon='pi pi-times'
                            label='Delete'
                            severity='danger'
                            onClick={() => setDeletePopupVisible(true)}
                        />
                        <Button
                            icon='pi pi-check'
                            label='Save changes'
                            onClick={handleSubmit}
                        />

                        <ConfirmPopup
                            acceptClassName='p-button-danger'
                            target={deleteButton.current!}
                            visible={deletePopupVisible}
                            onHide={() => setDeletePopupVisible(false)}
                            message={`Are you sure you want to remove ${form.firstname} ${form.lastname} from your customers?`}
                            icon='pi pi-exclamation-triangle'
                            defaultFocus='reject'
                            accept={accept}
                            reject={reject}
                        />
                    </div>
                </div>
            </div>
        </>
    );
};
export default CustomerInformation;
