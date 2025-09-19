import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateDocumentPopUp from './create-document-popup';
import type { Document } from '../../../../../types/Document';
import { http } from '../../../../../../services/http';
import type { Project } from '../../../../../types/Project';
import type { Property } from '../../../../../types/Property';
import type { HouseOwner } from '../../../../../types/HouseOwner';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import { useSpinner } from '../../../../../utils/SpinnerProvider';

type CustomerDocumentsProps = {
    id: string;
};

const CustomerDocuments = ({ id }: CustomerDocumentsProps) => {
    const [ref, refresh] = useState(0);

    const navigate = useNavigate();

    const [addDocumentVisible, setAddDocumentVisible] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const { showSpinner, hideSpinner } = useSpinner();

    let [documents, setDocuments] = useState<Document[]>([]);

    const fetchDocuments = async () => {
        try {
            showSpinner();
            const docs = await http.get<any[]>(`/documents?houseOwnerId=${id}`);

            const enrichedDocs = await Promise.all(
                docs.map(async (document) => {
                    let project: Project;
                    let property: Property;
                    let houseowner: HouseOwner;

                    if (document.project) {
                        project = await http.get<Project>(
                            `/projects/${document.project}`,
                        );
                        property = await http.get<Property>(
                            `/properties/${project.property}`,
                        );

                        houseowner = await http.get<HouseOwner>(
                            `/houseowners/${property.houseOwner}`,
                        );
                    }

                    if (document.property) {
                        property = await http.get<Property>(
                            `/properties/${document.property}`,
                        );

                        houseowner = await http.get<HouseOwner>(
                            `/houseowners/${property.houseOwner}`,
                        );
                    }

                    return {
                        ...document,
                        property: { id: property!._id, name: property!.name },
                        houseOwner: {
                            id: houseowner!._id,
                            name: `${houseowner!.firstname} ${houseowner!.lastname}`,
                        },
                        project: {
                            id: project! ? project!._id : '',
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

    const header = (
        <>
            <div className='flex gap-2'>
                <InputText
                    id='searchterm'
                    name='searchTerm'
                    value={searchTerm}
                    className='h-9 w-full'
                    placeholder='Search'
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                    }}
                />
                <Button
                    className='h-9 w-9 text-sm'
                    icon='pi pi-refresh'
                    rounded
                    outlined
                    tooltip='Refresh'
                    onClick={() => refresh(ref + 1)}
                ></Button>
            </div>
        </>
    );

    const download = async (doc: Document) => {
        const { url, name } = await http.get<{ url: string; name: string }>(
            `/documents/download/${doc._id}`,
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
            defaultFocus: 'reject',
            accept: () => accept(rowData),
            reject,
        });
    };

    const actionBody = (rowData: Document) => {
        return (
            <>
                <div className='flex justify-center gap-x-2'>
                    <Button
                        icon='pi pi-download'
                        rounded
                        className='h-8 w-8 text-sm'
                        tooltip='Download'
                        onClick={() => download(rowData as Document)}
                    ></Button>
                    <Button
                        icon='pi pi-trash'
                        severity='danger'
                        rounded
                        className='h-8 w-8 text-sm'
                        onClick={() => confirm(rowData as Document)}
                    ></Button>
                </div>
            </>
        );
    };

    useEffect(() => {
        fetchDocuments();
    }, [ref]);

    return (
        <div>
            <ConfirmDialog />
            <Dialog
                header='Add Document'
                visible={addDocumentVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    if (!addDocumentVisible) return;
                    setAddDocumentVisible(false);
                }}
            >
                <CreateDocumentPopUp
                    id={id}
                    onSubmit={() => {
                        setAddDocumentVisible(false);
                        refresh(ref + 1);
                    }}
                ></CreateDocumentPopUp>
            </Dialog>
            <div className='flex justify-between pb-4'>
                <Button
                    outlined
                    className='h-10'
                    icon='pi pi-arrow-left'
                    onClick={() => navigate('/app/customer')}
                ></Button>
                <Button
                    className='h-10'
                    icon='pi pi-plus'
                    label='Add Document'
                    onClick={() => setAddDocumentVisible(true)}
                ></Button>
            </div>
            <DataTable
                value={documents!.filter((el) =>
                    el.name.startsWith(searchTerm),
                )}
                paginator
                rows={10}
                header={header}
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
        </div>
    );
};

export default CustomerDocuments;
