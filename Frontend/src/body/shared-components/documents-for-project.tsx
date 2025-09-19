import { Card } from 'primereact/card';
import { useParams } from "react-router-dom";
import { useState } from 'react';
import { useSpinner } from '../../../src/utils/SpinnerProvider';
import { http } from '../../../services/http';
import type { Project } from '../../types/Project';
import type { Property } from '../../types/Property';
import type { HouseOwner } from '../../types/HouseOwner';
import type { Document } from '../../types/Document';
import { useEffect } from 'react';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import { DataTable } from 'primereact/datatable';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import CreateDocumentForProjectPopUp  from '../app/project/create-document-for-project-popup';
import { Dialog } from 'primereact/dialog';

interface DocumentsForProjectProps {
    isEnergyConsultantView?: boolean;
}

export const DocumentsForProject: React.FC<DocumentsForProjectProps> = ({ 
    isEnergyConsultantView = false 
}) => { 

    const [createDocumentPopupVisible, setCreateDocumentPopupVisible] = useState(false);

    const [ref, refresh] = useState(0);
    const { showSpinner, hideSpinner } = useSpinner();
    
    // projectId
    const { id } = useParams();

    let [documents, setDocuments] = useState<Document[]>([]);
    

    const fetchDocuments = async () => {
        try {
            showSpinner();
            
            let docs: any[] = [];
            if (isEnergyConsultantView) {
                docs = await http.get<any[]>(`/documents?projectId=${id}`);
            }
            else {
                docs = await http.get<any[]>(`/houseowner-portal/me/projects/${id}/documents`);
            }

            const enrichedDocs = await Promise.all(
                docs.map(async (document) => {
                    let project: Project;
                    let property: Property;
                    let houseowner: HouseOwner;

                    if (document.project) {
                        const projectUrl = isEnergyConsultantView
                                ? `/projects/${document.project}`
                                : `/houseowner-portal/me/projects/${document.project}`;

                        project = await http.get<Project>(projectUrl);

                        const propertyUrl = isEnergyConsultantView
                                ? `/properties/${project.property}`
                                : `/houseowner-portal/me/properties/${project.property}`;
                        property = await http.get<Property>(propertyUrl);


                        const houseOwnerUrl = isEnergyConsultantView
                                ? `/houseowners/${property.houseOwner}`
                                : `/houseowner-portal/me/`;
                        houseowner = await http.get<HouseOwner>(houseOwnerUrl);

                    }

                    return {
                        ...document,
                        property: { _id: property!._id, name: property!.name },
                        houseOwner: {
                            _id: houseowner!._id,
                            name: `${houseowner!.firstname} ${houseowner!.lastname}`,
                        },
                        project: {
                            _id: project! ? project!._id : '',
                            name: project! ? project!.name : '',
                        },
                        address: project!
                            ? project!.address
                            : property!.address,
                    };
                }),
            );

            setDocuments(enrichedDocs);
            hideSpinner();
        } catch (err) {
            hideSpinner();
            console.error(err);
        }
    };


    useEffect(() => {
        fetchDocuments();
    }, [ref]);

    const download = async (doc: Document) => {

        let fetchUrl = '';
        if(isEnergyConsultantView)  {
            fetchUrl = `/documents/download/${doc._id}`;
        } else {
            fetchUrl = `/houseowner-portal/me/documents/${doc._id}/download`;
        }

        const { url, name } = await http.get<{ url: string; name: string }>(
            fetchUrl,
        );

        const response = await fetch(url);

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(blobUrl);
    };

    const deleteDoc = async (doc: Document) => {
        http.delete(`/documents/${doc._id}`).then(() => {
            refresh(ref + 1);
        });
    };


    const accept = (rowData: Document) => {
        deleteDoc(rowData as Document);
    };

    const reject = () => {};

    const confirm = (rowData: Document) => {
        confirmDialog({
            message: 'Do you want to delete this document?',
            header: 'Delete Confirmation',
            acceptClassName: 'p-button-danger',
            accept: () => accept(rowData),
            reject,
        });
    };

    const actionBody = (rowData: Document) => {
        return (
            <>
                <div className='flex justify-center gap-x-2'>
                    <ConfirmDialog />
                    <Button
                        icon='pi pi-download'
                        rounded
                        className='h-8 w-8 text-sm'
                        tooltip='Download'
                        onClick={() => download(rowData as Document)}
                    ></Button>
                    {isEnergyConsultantView && (
                        <Button
                            icon='pi pi-trash'
                            severity='danger'
                            rounded
                            className='h-8 w-8 text-sm'
                            onClick={() => confirm(rowData as Document)}
                        ></Button>
                    )}
                </div>
            </>
        );
    };

    return (
        <div className='flex h-full flex-col gap-y-4'>
            <div className='space-y-6'>
                <Card
                className='border-rounded m-4'
                    pt={{
                        content: {
                            className: 'pt-10',
                        },
                    }}
                    title={
                        <div className='flex items-center justify-between'>
                            <span className="">Documents of Project</span>      
                            {isEnergyConsultantView && (
                                <Button
                                    label='Add Document'
                                    icon='pi pi-plus'
                                    className='mt-4'
                                    onClick={() => {
                                        setCreateDocumentPopupVisible(true);
                                    }}
                                />
                            )}
                        </div>          
                    }
                >

                    <DataTable
                        value={documents}
                        paginator
                        rows={10}
                        tableStyle={{ minWidth: '50rem' }}
                        dataKey='_id'
                        rowClassName={() => 'hover:text-primary hover:cursor-pointer'}
                    >
                        <Column field='name' header='Name' sortable filter />
                        <Column
                            header='Property'
                            sortable
                            body={(row) =>
                                typeof row.property === 'string'
                                    ? row.property
                                    : row.property?.name || ''
                            }
                        />
                        <Column
                            header='Address'
                            sortable
                            body={(row) =>
                                row.address
                                    ? `${row.address.street || ''}, ${row.address.postCode || ''} ${row.address.city || ''}`
                                    : ''
                            }
                        />
                        <Column
                            header='Project'
                            sortable
                            body={(row) =>
                                typeof row.project === 'string'
                                    ? row.project
                                    : row.project?.name || ''
                            }
                        />
                        <Column header='Action' body={actionBody} />
                    </DataTable>

                </Card>
            </div>

            <Dialog
                header='Add Document'
                visible={createDocumentPopupVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    if (!createDocumentPopupVisible) return;
                    setCreateDocumentPopupVisible(false);
                }}
            >
                <CreateDocumentForProjectPopUp
                    projectId={id!}
                    onSubmit={(newDocument) => {
                        setCreateDocumentPopupVisible(false);
                        setDocuments((prev) => [...prev, newDocument]);
                    }}
                />
            </Dialog>
        </div>
    )


}