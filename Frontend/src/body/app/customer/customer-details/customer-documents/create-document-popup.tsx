import { Dropdown } from 'primereact/dropdown';
import { FloatLabel } from 'primereact/floatlabel';
import { useEffect, useState } from 'react';
import type { Project } from '../../../../../types/Project';
import { FileUpload, type FileUploadFile } from 'primereact/fileupload';
import { Button } from 'primereact/button';
import { http } from '../../../../../../services/http';
import type { Document } from '../../../../../types/Document';
import type { File } from 'buffer';
import { useToast } from '../../../../../utils/ToastProvider';
import { RadioButton } from 'primereact/radiobutton';
import type { Property } from '../../../../../types/Property';
import { useRef } from 'react';

type CreateDocumentPopUpProps = {
    id: String;
    onSubmit: () => void;
};

const CreateDocumentPopUp = ({ id, onSubmit }: CreateDocumentPopUpProps) => {
    const [project, setProject] = useState<Project>();
    const [projects, setProjects] = useState<Project[]>([]);

    const [property, setProperty] = useState<Property>();
    const [properties, setProperties] = useState<Property[]>([]);
    const [showError, setShowError] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const { showToast } = useToast();

    const [file, setFile] = useState<File>();
    let fileUploadRef = useRef<any>(null);

    const fetchProjects = async () => {
        try {
            const projectsFetched = await http.get<Project[]>(
                `/projects?idHouseOwner=${id}`,
            );
            setProjects(projectsFetched);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProperties = async () => {
        try {
            const propertiesFetched = await http.get<Property[]>(
                `/properties?idHouseOwner=${id}`,
            );
            setProperties(propertiesFetched);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChangeProject = (change: Project) => {
        setProject(change);
    };

    const handleChangeProperty = (change: Property) => {
        setProperty(change);
    };

    const handleUpload = (e: any) => {
        setFile(e.files[0]);
        if (fileUploadRef.current) {
            fileUploadRef.current.clear();
        }
    };

    const handleSubmit = () => {
        if (!file) {
            showToast({
                severity: 'error',
                summary: 'No file selected',
                detail: 'Please select a file to upload.',
                life: 3000,
            });
            return;
        }

        if (!project && !property) {
            setShowError(true);
            showToast({
                severity: 'error',
                summary: 'No selection made',
                detail: 'Please select a project or property to attach the document to.',
                life: 3000,
            });
            return;
        }
        setIsUploading(true);
        setShowError(false);
        const body = new FormData();

        body.append('file', file as Blob);

        if (pick === 'project') {
            body.append('projectId', String(project!._id));
        }
        if (pick === 'property') {
            body.append('propertyId', String(property!._id));
        }

        http.post<Document>(`/documents`, body)
            .then((res) => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The Document has been created.`,
                    life: 3000,
                });
                
                onSubmit();
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The Document couldn't be created.`,
                    life: 3000,
                });
            }).finally(() => {
                setIsUploading(false);
            });
    };

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    const onValidationFail = (f: FileUploadFile) => {
        if (f.size > MAX_FILE_SIZE) {
            showToast({
                severity: 'error',
                summary: 'File too large',
                detail: 'The selected file exceeds the 10 MB limit.',
                life: 3000,
            });
        }
    };

    useEffect(() => {
        fetchProjects();
        fetchProperties();
    }, []);

    const [pick, setPick] = useState<'property' | 'project'>('property');

    return (
        <div className='flex flex-col gap-y-4'>
            <div className='flex gap-x-4 pb-2'>
                <div>Attach to:</div>

                <div className='hover:cursor-pointer'>
                    <RadioButton
                        inputId='property'
                        name='property'
                        value='property'
                        onChange={(e) => {
                            setPick(e.value);
                            setShowError(false);
                        }}
                        checked={pick === 'property'}
                    />
                    <label
                        htmlFor='property'
                        className='ml-2 hover:cursor-pointer'
                    >
                        Property
                    </label>
                </div>
                <div className='hover:cursor-pointer'>
                    <RadioButton
                        inputId='project'
                        name='project'
                        value='project'
                        onChange={(e) => {
                            setPick(e.value);
                            setShowError(false);
                        }}
                        checked={pick === 'project'}
                    />
                    <label
                        htmlFor='project'
                        className='ml-2 hover:cursor-pointer'
                    >
                        Project
                    </label>
                </div>
            </div>
            <div className='flex w-full gap-x-4'>
                {pick === 'project' && (
                    <FloatLabel className='w-full'>
                        <Dropdown
                            className='md:w-14rem w-full'
                            invalid={
                                pick === 'project' && !project && showError
                            }
                            id='project'
                            value={project || ''}
                            options={Array.isArray(projects) ? projects : []}
                            optionLabel='name'
                            onChange={(e) =>
                                handleChangeProject(e.target.value)
                            }
                        ></Dropdown>
                        <label htmlFor='project'>Project*</label>
                    </FloatLabel>
                )}
                {pick === 'property' && (
                    <FloatLabel className='w-full'>
                        <Dropdown
                            invalid={
                                pick === 'property' && !property && showError
                            }
                            className='md:w-14rem w-full'
                            id='property'
                            value={property || ''}
                            options={
                                Array.isArray(properties) ? properties : []
                            }
                            optionLabel='name'
                            onChange={(e) =>
                                handleChangeProperty(e.target.value)
                            }
                        ></Dropdown>
                        <label htmlFor='property'>Property*</label>
                    </FloatLabel>
                )}
            </div>

            <div className='card mt-0'>
                <div className='flex gap-x-6 gap-y-2'>
                    <FileUpload
                        ref={fileUploadRef}
                        name='demo[]'
                        mode='basic'
                        accept='application/pdf'
                        auto
                        chooseLabel={`Choose ${file ? 'different' : ''} Document`}
                        chooseOptions={{ className: 'p-button-outlined' }}
                        customUpload
                        uploadHandler={handleUpload}
                        maxFileSize={MAX_FILE_SIZE}
                        onValidationFail={onValidationFail}
                    ></FileUpload>
                    {file && (
                        <div className='text-primary flex items-center justify-center gap-x-2 font-semibold'>
                            <i className='pi pi-upload'></i>
                            <div>{file.name}</div>
                        </div>
                    )}
                </div>
                <p className='mt-2 text-xs text-gray-500'>
                    Only <span className='font-semibold'>PDF</span> files with a
                    maximum size of <span className='font-semibold'>10MB</span>{' '}
                    are allowed.
                </p>
            </div>
            <div className='flex justify-end gap-x-4'>
                <Button
                    icon='pi pi-check'
                    label='Upload'
                    onClick={handleSubmit}
                    loading={isUploading}
                />
            </div>
        </div>
    );
};

export default CreateDocumentPopUp;
