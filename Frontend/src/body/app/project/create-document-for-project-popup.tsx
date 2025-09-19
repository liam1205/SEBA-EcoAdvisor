import { useState } from 'react';
import { FileUpload, type FileUploadFile } from 'primereact/fileupload';
import { Button } from 'primereact/button';
import { http } from '../../../../services/http';
import type { Document } from '../../../types/Document';
import type { File } from 'buffer';
import { useToast } from '../../../utils/ToastProvider';
import { useRef } from 'react';

type CreateDocumentForProjectPopUpProps = {
    projectId: string;
    onSubmit: (newDocument: Document) => void;
};

const CreateDocumentForProjectPopUp = ({
    projectId,
    onSubmit,
}: CreateDocumentForProjectPopUpProps) => {
    const { showToast } = useToast();

    const fileUploadRef = useRef<any>(null);

    const [isSending, setIsSending] = useState(false);
    const [file, setFile] = useState<File>();

    const handleUpload = (e: any) => {
        setFile(e.files[0]);
        if (fileUploadRef.current) {
            fileUploadRef.current.clear();
        }
    };
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    const onValidationFail = (file: FileUploadFile) => {
        if (file.size > MAX_FILE_SIZE) {
            showToast({
                severity: 'error',
                summary: 'File too large',
                detail: 'The selected file exceeds the 10 MB limit.',
                life: 3000,
            });
        }
    };

    const handleSubmit = () => {
        if (!file) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Please select a file to upload.',
                life: 3000,
            });
            return;
        }

        const body = new FormData();

        body.append('file', file as Blob);
        body.append('projectId', String(projectId));

        setIsSending(true);
        http.post<Document>(`/documents`, body)
            .then((res) => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The Document has been created.`,
                    life: 3000,
                });
                setIsSending(false);
                onSubmit(res);
            })
            .catch(() => {
                setIsSending(false);
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The Document couldn't be created.`,
                    life: 3000,
                });
            });
    };

    return (
        <div className='mt-2 flex flex-col gap-y-4'>
            <div className='card mt-0'>
                <div className='flex gap-x-6 gap-y-2'>
                    <FileUpload
                        ref={fileUploadRef}
                        name='uploadedFile'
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
                    label='Create'
                    onClick={handleSubmit}
                    loading={isSending}
                />
            </div>
        </div>
    );
};

export default CreateDocumentForProjectPopUp;
