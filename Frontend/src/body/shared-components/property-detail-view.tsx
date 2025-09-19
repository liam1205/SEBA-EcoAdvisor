import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { FloatLabel } from 'primereact/floatlabel';
import { useToast } from '../../utils/ToastProvider';
import { http } from '../../../services/http';
import type { Document } from '../../types/Document';
import type { Property } from '../../types/Property';
import type { Project } from '../../types/Project';
import type { HouseOwner } from '../../types/HouseOwner';
import { Tag } from 'primereact/tag';
import { useSpinner } from '../../utils/SpinnerProvider';
import { Dialog } from 'primereact/dialog';
import CustomerProjectsPopUp from './create-project-popup';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import CreateDocumentForPropertyPopUp from '../app/property/property-detail/create-document-from-property-popup';

interface PropertyDetailViewProps {
    propertyId?: string;
    isEnergyConsultantView?: boolean;
    baseRoute?: string;
}

const PropertyDetailView: React.FC<PropertyDetailViewProps> = ({
    propertyId: propPropertyId,
    isEnergyConsultantView = false,
    baseRoute = '/app',
}) => {
    const { id: paramPropertyId } = useParams();
    const propertyId = propPropertyId || paramPropertyId;
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { showSpinner, hideSpinner } = useSpinner();

    const [property, setProperty] = useState<Property | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [houseowner, setHouseowner] = useState<HouseOwner | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [addProjectVisible, setAddProjectVisible] = useState(false);
    const [deletePropertyPopupVisible, setDeletePropertyPopupVisible] =
        useState(false);
    const [addDocumentVisible, setAddDocumentVisible] = useState(false);
    const [showError, setShowError] = useState(false);

    const propertyApiRoute = isEnergyConsultantView
        ? `/properties/${propertyId}`
        : `/houseowner-portal/me/properties/${propertyId}`;
    const projectApiRoute = isEnergyConsultantView
        ? `/projects/property/${propertyId}`
        : `/houseowner-portal/me/properties/${propertyId}/projects`;

    // Form state for editing
    const [formData, setFormData] = useState({
        name: '',
        street: '',
        city: '',
        postCode: '',
        country: '',
        extraInfo: '',
    });

    // Fetch property data
    const fetchProperty = async () => {
        if (!propertyId) return;

        try {
            setIsLoading(true);
            const propertyData = await http.get<Property>(
                `${propertyApiRoute}`,
            );
            setProperty(propertyData);

            // Initialize form data
            setFormData({
                name: propertyData.name || '',
                street: propertyData.address?.street || '',
                city: propertyData.address?.city || '',
                postCode: propertyData.address?.postCode || '',
                country: propertyData.address?.country || '',
                extraInfo: propertyData.address?.extraInfo || '',
            });
        } catch (error) {
            console.error('Error fetching property:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to load property data',
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch projects for this property
    const fetchProjects = async () => {
        if (!propertyId) return;

        try {
            const projectsData = await http.get<Project[]>(
                `${projectApiRoute}`,
            );
            setProjects(projectsData);
        } catch (error) {
            console.error('Error fetching projects:', error);
            showToast({
                severity: 'warn',
                summary: 'Warning',
                detail: 'Failed to load projects data',
            });
        }
    };

    // Fetch houseowner information (only for energy consultant view)
    const fetchHouseowner = async () => {
        if (!property?.houseOwner || !isEnergyConsultantView) return;

        try {
            const houseownerData = await http.get<HouseOwner>(
                `/houseowners/${property.houseOwner}`,
            );
            setHouseowner(houseownerData);
        } catch (error) {
            console.error('Error fetching houseowner:', error);
            showToast({
                severity: 'warn',
                summary: 'Warning',
                detail: 'Failed to load houseowner data',
            });
        }
    };

    const fetchDocuments = async () => {
        if (!propertyId) return;

        try {
            const documentsData = await http.get<Document[]>(
                isEnergyConsultantView
                    ? `/documents/property/${propertyId}`
                    : `/houseowner-portal/me/properties/${propertyId}/documents`,
            );

            setDocuments(documentsData);
        } catch (error) {
            console.error('Error fetching documents:', error);
            showToast({
                severity: 'warn',
                summary: 'Warning',
                detail: 'Failed to load documents data',
            });
        }
    };

    useEffect(() => {
        fetchProperty();
        fetchProjects();
        fetchDocuments();
    }, [propertyId]);

    // Fetch houseowner data when property is loaded and we're in energy consultant view
    useEffect(() => {
        if (property && isEnergyConsultantView) {
            fetchHouseowner();
        }
    }, [property, isEnergyConsultantView]);

    useEffect(() => {
        if (isLoading) {
            showSpinner();
        } else {
            hideSpinner();
        }
    }, [isLoading]);

    // Save property changes
    const handleSave = async () => {
        if (!property || !isEnergyConsultantView) return;

        const hasRequired =
            formData.name &&
            formData.street &&
            formData.city &&
            formData.postCode &&
            formData.country;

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

        try {
            setIsSaving(true);

            const updatedProperty: Partial<Property> = {
                name: formData.name,
                address: {
                    street: formData.street,
                    city: formData.city,
                    postCode: formData.postCode,
                    country: formData.country,
                    extraInfo: formData.extraInfo,
                },
            };

            const savedProperty = await http.put<Property>(
                `/properties/${propertyId}`,
                updatedProperty,
            );
            setProperty(savedProperty);
            setIsEditing(false);

            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'Property updated successfully',
            });
        } catch (error) {
            console.error('Error saving property:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to save property',
            });
        } finally {
            setIsSaving(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        if (property) {
            setFormData({
                name: property.name || '',
                street: property.address?.street || '',
                city: property.address?.city || '',
                postCode: property.address?.postCode || '',
                country: property.address?.country || '',
                extraInfo: property.address?.extraInfo || '',
            });
        }
        setIsEditing(false);
    };

    const handleDeleteProperty = async () => {
        if (!propertyId || !isEnergyConsultantView) return;
        try {
            await http.delete(`/properties/${propertyId}`);
            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'Property deleted successfully',
            });
            if (houseowner) {
                navigate(
                    `${baseRoute}/customer/details?id=${houseowner._id}&tab=properties`,
                );
            }
        } catch (error) {
            console.error('Error deleting property:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to delete property',
            });
        }
    };

    // Navigate to project details
    const onProjectRowClick = (event: DataTableRowClickEvent) => {
        const project = event.data as Project;
        navigate(`${baseRoute}/project/${project._id}`, {
            state: { project },
        });
    };

    // Status template for projects
    const projectTypeBodyTemplate = (project: Project) => {
        const getSeverity = (
            projectType: string,
        ): 'success' | 'info' | 'warning' | 'secondary' | 'danger' => {
            switch (projectType) {
                case 'Photovoltaik':
                    return 'success';
                case 'Balcony Solar':
                    return 'info';
                case 'Heatpump':
                    return 'warning';
                default:
                    return 'secondary';
            }
        };

        return (
            <Tag
                value={project.projectType}
                severity={getSeverity(project.projectType)}
            />
        );
    };

    const openDocument = async (document: Document) => {
        try {
            const downloadUrl = isEnergyConsultantView
                ? `/documents/download/${document._id}`
                : `/houseowner-portal/me/documents/${document._id}/download`;

            const response = await http.get<{
                url: string;
                name: string;
                fileType: string;
            }>(downloadUrl);

            window.open(response.url, '_blank');
        } catch (error) {
            console.error('Error opening document:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to open document',
            });
        }
    };

    const handleDeleteDocument = async (document: Document) => {
        try {
            await http.delete(`/documents/${document._id}`);
            setDocuments((prev) =>
                prev.filter((doc) => doc._id !== document._id),
            );
            showToast({
                severity: 'success',
                summary: 'Success',
                detail: 'Document deleted successfully',
            });
        } catch (error) {
            console.error('Error deleting document:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to delete document',
            });
        }
    };

    const confirmDeleteDocument = (document: Document) => {
        confirmDialog({
            message: `Are you sure you want to delete this document?`,
            accept: () => handleDeleteDocument(document),
            defaultFocus: 'reject',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
        });
    };

    const actionBody = (rowData: Document) => {
        return (
            <Button
                icon='pi pi-trash'
                severity='danger'
                rounded
                className='h-8 w-8 text-sm'
                onClick={() => confirmDeleteDocument(rowData as Document)}
            ></Button>
        );
    };

    if (!property) {
        return (
            <div className='p-4'>
                <Card className='border-rounded'>
                    <div className='p-4 text-center'>
                        <p className='text-lg text-gray-600'>
                            Property not found
                        </p>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <>
            <div className='space-y-6'>
                <Card
                    className='border-rounded'
                    pt={{
                        content: {
                            className: 'pt-10',
                        },
                    }}
                    title={
                        <div className='mb-4 flex items-center justify-between'>
                            <span>Property Details</span>
                            {isEnergyConsultantView && !isEditing && (
                                <div className='space-x-2'>
                                    <Button
                                        icon='pi pi-pencil'
                                        label='Edit'
                                        className='p-button-sm'
                                        onClick={() => setIsEditing(true)}
                                    />
                                    <Button
                                        icon='pi pi-trash'
                                        className='p-button-sm p-button-danger'
                                        onClick={() => {
                                            setDeletePropertyPopupVisible(true);
                                        }}
                                    />
                                </div>
                            )}
                            {isEnergyConsultantView && isEditing && (
                                <div className='space-x-2'>
                                    <Button
                                        icon='pi pi-check'
                                        label='Save'
                                        className='p-button-sm p-button-success'
                                        onClick={handleSave}
                                        loading={isSaving}
                                    />
                                    <Button
                                        icon='pi pi-times'
                                        label='Cancel'
                                        className='p-button-sm p-button-secondary'
                                        onClick={handleCancel}
                                    />
                                </div>
                            )}
                        </div>
                    }
                    subTitle={
                        isEnergyConsultantView &&
                        houseowner && (
                            <div className='flex items-center justify-between gap-4'>
                                <div className='flex items-center gap-3'>
                                    <span
                                        className='pi pi-info-circle'
                                        style={{
                                            fontSize: '1.5rem',
                                            color: 'var(--primary-color)',
                                        }}
                                    />
                                    <span className='text-sm font-medium text-gray-700'>
                                        This property belongs to{' '}
                                        <Link
                                            className='text-blue-600 hover:underline'
                                            to={`${baseRoute}/customer/details?id=${houseowner._id}`}
                                        >
                                            {houseowner.firstname}{' '}
                                            {houseowner.lastname}
                                        </Link>
                                    </span>
                                </div>
                            </div>
                        )
                    }
                >
                    <div className='grid grid-cols-1 gap-x-4 gap-y-8 md:grid-cols-2'>
                        <FloatLabel>
                            <InputText
                                id='propertyName'
                                value={formData.name}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s]/}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        name: e.target.value,
                                    })
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    setFormData({
                                        ...formData,
                                        name: input,
                                    })
                                }}
                                disabled={!isEditing}
                                className={`w-full ${showError && !formData.name ? 'p-invalid' : ''}`}
                            />
                            <label htmlFor='propertyName'>Property Name*</label>
                        </FloatLabel>

                        <FloatLabel>
                            <InputText
                                id='street'
                                value={formData.street}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.]/}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        street: e.target.value,
                                    })
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    setFormData({
                                        ...formData,
                                        street: input,
                                    })
                                }}
                                disabled={!isEditing}
                                className={`w-full ${showError && !formData.street ? 'p-invalid' : ''}`}
                            />
                            <label htmlFor='street'>Street*</label>
                        </FloatLabel>

                        <FloatLabel>
                            <InputText
                                id='city'
                                value={formData.city}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s.'-]/}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        city: e.target.value,
                                    })
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    setFormData({
                                        ...formData,
                                        city: input,
                                    })
                                }}
                                disabled={!isEditing}
                                className={`w-full ${showError && !formData.city ? 'p-invalid' : ''}`}
                            />
                            <label htmlFor='city'>City*</label>
                        </FloatLabel>

                        <FloatLabel>
                            <InputText
                                id='postCode'
                                value={formData.postCode}
                                keyfilter='pint'
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        postCode: e.target.value,
                                    })
                                }
                                disabled={!isEditing}
                                className={`w-full ${showError && !formData.postCode ? 'p-invalid' : ''}`}
                            />
                            <label htmlFor='postCode'>Post Code*</label>
                        </FloatLabel>

                        {/* Country */}
                        <FloatLabel>
                            <InputText
                                id='country'
                                value={formData.country}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ\s'-]/}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        country: e.target.value,
                                    })
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    setFormData({
                                        ...formData,
                                        country: input,
                                    })
                                }}
                                disabled={!isEditing}
                                className={`w-full ${showError && !formData.country ? 'p-invalid' : ''}`}
                            />
                            <label htmlFor='country'>Country*</label>
                        </FloatLabel>
                        <FloatLabel>
                            <InputText
                                id='extraInfo'
                                value={formData.extraInfo}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s.,#/\-()']/}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        extraInfo: e.target.value,
                                    })
                                }
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    setFormData({
                                        ...formData,
                                        extraInfo: input,
                                    })
                                }}
                                disabled={!isEditing}
                                className='w-full'
                            />
                            <label htmlFor='extraInfo'>
                                Additional Information
                            </label>
                        </FloatLabel>
                    </div>
                </Card>

                <Card
                    className='border-rounded'
                    title={
                        <div className='flex items-center justify-between'>
                            <span>Projects</span>
                            {isEnergyConsultantView && (
                                <Button
                                    label='Create Project'
                                    icon='pi pi-plus'
                                    className='mt-4'
                                    onClick={() => {
                                        setAddProjectVisible(true);
                                    }}
                                />
                            )}
                        </div>
                    }
                >
                    <DataTable
                        value={projects}
                        onRowClick={onProjectRowClick}
                        dataKey='_id'
                        rowClassName={() =>
                            'hover:text-primary hover:cursor-pointer'
                        }
                        stripedRows
                        scrollable
                        emptyMessage='No projects found for this property'
                    >
                        <Column field='name' header='Project Name' sortable />
                        <Column
                            field='projectType'
                            header='Type'
                            body={projectTypeBodyTemplate}
                            sortable
                            filter
                        />
                        <Column field='address.city' header='City' sortable />
                        <Column
                            field='address.street'
                            header='Street'
                            sortable
                        />
                    </DataTable>
                </Card>

                <Card
                    className='border-rounded'
                    title={
                        <div className='flex items-center justify-between'>
                            <span>Documents</span>
                            {isEnergyConsultantView && (
                                <Button
                                    label='Add Document'
                                    icon='pi pi-plus'
                                    className='mt-4'
                                    onClick={() => {
                                        setAddDocumentVisible(true);
                                    }}
                                />
                            )}
                        </div>
                    }
                >
                    <DataTable
                        value={documents}
                        dataKey='_id'
                        rowClassName={() =>
                            'hover:text-primary hover:cursor-pointer'
                        }
                        paginator
                        rows={10}
                        onRowClick={(e) => openDocument(e.data as Document)}
                        stripedRows
                        scrollable
                        emptyMessage='No documents found for this property'
                    >
                        <Column
                            field='name'
                            header='Document Name'
                            sortable
                            filter
                        />
                        <Column
                            field='uploadedAt'
                            header='Uploaded At'
                            body={(doc: Document) => {
                                return (<>{new Date(doc.uploadedAt).toLocaleString()}</>)
                            }}
                            sortable
                            filter
                        />
                        {isEnergyConsultantView && (
                            <Column header='Action' body={actionBody} />
                        )}
                    </DataTable>
                </Card>
            </div>

            <ConfirmDialog />

            <ConfirmDialog
                acceptClassName='p-button-danger'
                visible={deletePropertyPopupVisible}
                onHide={() => setDeletePropertyPopupVisible(false)}
                message={`Are you sure you want to delete this property and all projects and documents related to it?`}
                icon='pi pi-exclamation-triangle'
                accept={handleDeleteProperty}
                reject={() => setDeletePropertyPopupVisible(false)}
                defaultFocus='reject'
            />

            <Dialog
                header='Add Project'
                visible={addProjectVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    if (!addProjectVisible) return;
                    setAddProjectVisible(false);
                }}
            >
                <CustomerProjectsPopUp
                    id={property.houseOwner}
                    predefinedProperty={property}
                    onSubmit={(project) => {
                        setAddProjectVisible(false);
                        if (project) {
                            setProjects((prev) => [...prev, project]);
                        }
                    }}
                ></CustomerProjectsPopUp>
            </Dialog>

            <Dialog
                header='Add Document'
                visible={addDocumentVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    if (!addDocumentVisible) return;
                    setAddDocumentVisible(false);
                }}
            >
                <CreateDocumentForPropertyPopUp
                    property={property}
                    onSubmit={(newDocument) => {
                        setAddDocumentVisible(false);
                        setDocuments((prev) => [...prev, newDocument]);
                    }}
                />
            </Dialog>
        </>
    );
};

export default PropertyDetailView;
