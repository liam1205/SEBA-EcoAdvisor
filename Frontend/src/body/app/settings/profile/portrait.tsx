import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { FileUpload, type FileUploadFile } from 'primereact/fileupload';
import { FloatLabel } from 'primereact/floatlabel';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { useEffect, useState } from 'react';
import type { EnergyConsultant } from '../../../../types/EnergyConsultant';
import { useToast } from '../../../../utils/ToastProvider';
import { http } from '../../../../../services/http';
import { useAuth } from '../../../../utils/AuthProvider';
import { Avatar } from 'primereact/avatar';
import { useRef } from 'react';

const Portrait = () => {
    const { user, isUserLoadingFromStorage } = useAuth();
    let id = user?.id;

    const fileUploadRef = useRef<any>(null);

    const { showToast } = useToast();
    const [showError, setShowError] = useState(false);

    const [consultant, setConsultant] = useState<EnergyConsultant>();

    const fetchConsultant = () => {
        if (!isUserLoadingFromStorage) {
            const fetch = async () => {
                try {
                    const fetchedConsultant = await http.get<EnergyConsultant>(
                        `/energy-consultants/single`,
                    );
                    setConsultant(fetchedConsultant);
                } catch (error) {
                    console.error('Error: ', error);
                }
            };
            fetch();
        }
    };

    useEffect(() => {
        id = user?.id;
        fetchConsultant();
    }, [user, isUserLoadingFromStorage]);

    const handleSubmit = () => {
        const hasRequired =
            consultant?.profile?.motivation &&
            consultant?.profile?.specialization &&
            consultant?.profile?.activeArea &&
            consultant?.profile?.email &&
            consultant?.profile?.phone;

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

        let body = new FormData();

        body.append('profile.picture', consultant?.profile?.picture); // for picture upload

        const { picture, ...rest } = consultant?.profile || {};

        Object.entries(rest).forEach(([key, value]) => {
            if (value !== undefined && value !== null)
                body.append(`profile.${key}`, value);
        });

        http.put<EnergyConsultant>(`/energy-consultants/portrait`, body)
            .then((res) => {
                setConsultant(res);
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The profile card information have been updated successfully.`,
                    life: 3000,
                });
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

    const handleChangeProfile = (key: string, value: string) => {
        setConsultant((prev) => ({
            ...prev!,
            profile: {
                ...prev!.profile,
                [key]: value as string,
            },
        }));
    };

    const handleUpload = (e: any) => {
        const file = e.files[0];
        if (fileUploadRef.current) {
            fileUploadRef.current.clear();
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e?.target?.result;
            if (result) {
                setConsultant((prev) => ({
                    ...prev!,
                    profile: {
                        ...prev!.profile,
                        picture: result,
                    },
                }));
            }
        };
        reader.readAsDataURL(file);
    };

    // Limit profile pictures to 2MB for fast uploads and good quality
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

    const onValidationFail = (file: FileUploadFile) => {
        if (file.size > MAX_FILE_SIZE) {
            showToast({
                severity: 'error',
                summary: 'File too large',
                detail: 'The selected file exceeds the 2 MB limit.',
                life: 3000,
            });
        }
    };

    return (
        <div className='flex flex-col gap-y-6'>
            <div className='mt-2 flex flex-col'>
                <h1 className='text-2xl font-bold'>Profile Card</h1>
                <div className='flex flex-col items-center justify-center gap-y-2 rounded-full'>
                    {consultant?.profile?.picture && (
                        <img
                            src={consultant?.profile.picture}
                            alt='Uploaded'
                            className='justify-content-center mr-2 flex h-72 w-72 items-center rounded-full border-1 border-gray-300'
                        />
                    )}
                    {!consultant?.profile?.picture && (
                        <Avatar
                            className='flex h-72 w-72 items-center justify-center rounded-full border-1 border-gray-300 font-semibold text-gray-500'
                            label={
                                consultant?.firstname && consultant?.lastname
                                    ? consultant.firstname[0] +
                                      consultant.lastname[0]
                                    : '?'
                            }
                            size='xlarge'
                            shape='circle'
                        />
                    )}

                    <div className='flex gap-x-2'>
                        <FileUpload
                            ref={fileUploadRef}
                            name='demo[]'
                            mode='basic'
                            accept='image/*'
                            auto
                            chooseLabel={`Choose profile picture`}
                            chooseOptions={{ className: 'p-button-outlined' }}
                            customUpload
                            uploadHandler={handleUpload}
                            maxFileSize={MAX_FILE_SIZE}
                            onValidationFail={onValidationFail}
                        />
                    </div>
                    <p className='mt-2 text-xs text-gray-500'>
                        Only <span className='font-semibold'>png</span> and{' '}
                        <span className='font-semibold'>jpeg</span> files are
                        allowed with a maximum size of <span className='font-semibold'>2MB</span>.
                    </p>
                </div>
                <Divider layout='horizontal' className='mb-8'></Divider>
                <div className='flex flex-col gap-y-8'>
                    <FloatLabel>
                        <InputTextarea
                            value={consultant?.profile?.motivation || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                            id='motivation'
                            className={`h-20 w-full ${showError && !consultant?.profile?.motivation ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                const maxLength = 156;
                                const value = element.target.value.slice(
                                    0,
                                    maxLength,
                                );
                                handleChangeProfile('motivation', value);
                            }}
                            tooltip='Your motivation for helping your clients
                            156 characters max'
                            tooltipOptions={{ position: 'left' }}
                        />
                        <label htmlFor='motivation'>Motivation*</label>
                    </FloatLabel>
                    <FloatLabel>
                        <InputTextarea
                            value={consultant?.profile?.specialization || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                            id='specialization'
                            className={`h-20 w-full ${showError && !consultant?.profile?.specialization ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                const maxLength = 156;
                                const value = element.target.value.slice(
                                    0,
                                    maxLength,
                                );
                                handleChangeProfile('specialization', value);
                            }}
                            tooltip='Your specialization in the energy consultant sector
                            156 characters max'
                            tooltipOptions={{ position: 'left' }}
                        />
                        <label htmlFor='specialization'>Specialization*</label>
                    </FloatLabel>
                    <FloatLabel>
                        <InputText
                            value={consultant?.profile?.activeArea || ''}
                            keyfilter={/[a-zA-ZäöüßÄÖÜ\s-,]/}
                            id='activeArea'
                            className={`h-9 w-full ${showError && !consultant?.profile?.activeArea ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                handleChangeProfile(
                                    'activeArea',
                                    element.target.value,
                                );
                            }}
                            tooltip='Areas where you are active as an energy consultant
                            Separate multiple areas with commas; 5 areas max'
                            tooltipOptions={{ position: 'left' }}
                        />
                        <label htmlFor='activeArea'>Active Area*</label>
                    </FloatLabel>
                    <FloatLabel>
                        <InputText
                            keyfilter='email'
                            value={consultant?.profile?.email || ''}
                            id='emailPortrait'
                            className={`h-9 w-full ${showError && !consultant?.profile?.email ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                const maxLength = 52;
                                const value = element.target.value.slice(
                                    0,
                                    maxLength,
                                );
                                handleChangeProfile('email', value);
                            }}
                            tooltip='Your email address for your leads to initiate contact
                            52 characters max'
                            tooltipOptions={{ position: 'left' }}
                        />
                        <label htmlFor='emailPortrait'>E-Mail*</label>
                    </FloatLabel>
                    <FloatLabel>
                        <InputText
                            keyfilter={/[0-9+\-()\s]/}
                            value={consultant?.profile?.phone || ''}
                            id='phone'
                            className={`h-9 w-full ${showError && !consultant?.profile?.phone ? 'p-invalid' : ''}`}
                            onChange={(element) => {
                                const maxLength = 52;
                                const value = element.target.value.slice(
                                    0,
                                    maxLength,
                                );
                                handleChangeProfile('phone', value);
                            }}
                            onBlur={(element) => {
                                const input = element.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChangeProfile('phone', input);
                            }}
                            tooltip='Your phone mumber for your leads to initiate contact
                            52 characters max'
                            tooltipOptions={{ position: 'left' }}
                        />
                        <label htmlFor='phone'>Phone Nr.*</label>
                    </FloatLabel>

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
        </div>
    );
};

export default Portrait;
