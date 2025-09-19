import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerProjectsPopUp from '../../../../shared-components/create-project-popup';
import { http } from '../../../../../../services/http';
import type { Project } from '../../../../../types/Project';
import type { Property } from '../../../../../types/Property';
import { useSpinner } from '../../../../../utils/SpinnerProvider';
import { Tag } from 'primereact/tag';


type CustomerProjectsProps = {
    houseOwnerId: string;
};

const CustomerProjects = ({ houseOwnerId }: CustomerProjectsProps) => {
    const { showSpinner, hideSpinner } = useSpinner();

    const navigate = useNavigate();

    const [addProjectVisible, setAddProjectVisible] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const [projects, setProjects] = useState<Project[]>([]);

    const [refetchId, setRefetchId] = useState(0);
    const fetchProjects = async () => {
        try {
            showSpinner();

            const initialProjectsData = await http.get<Project[]>(
                `/projects?idHouseOwner=${houseOwnerId}`,
            );
            setProjects(initialProjectsData);

            const enriched = await Promise.all(
                initialProjectsData.map(async (project) => {
                    try {
                        const property = await http.get<Property>(
                            `/properties/${project.property}`,
                        );
                        return {
                            ...project,
                            propertyName: property.name,
                        };
                    } catch (error) {
                        console.error(
                            `Error fetching property for project ${project.property}:`,
                            error,
                        );
                        return { ...project, propertyName: '' };
                    }
                }),
            );

            setProjects(enriched);
        } catch (error) {
            console.error(error);
        } finally {
            hideSpinner();
        }
    };

    useEffect(() => {
        fetchProjects();
    }, [refetchId]);

    const header = (
        <>
            <div className='flex gap-2'>
                <InputText
                    id='searchterm'
                    name='searchTerm'
                    value={searchTerm}
                    className='h-9 w-full'
                    placeholder='Search'
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button
                    className='h-9 w-9 text-sm'
                    icon='pi pi-refresh'
                    rounded
                    outlined
                    tooltip='Refresh'
                    onClick={fetchProjects}
                ></Button>
            </div>
        </>
    );

    const open = (project: Project) => {
        navigate(`/app/project/${project._id}`, {
            state: {project}
        });
    };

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
    return (
        <div>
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
                    id={houseOwnerId}
                    onSubmit={() => {
                        setAddProjectVisible(false);
                        setRefetchId(refetchId + 1);
                    }}
                ></CustomerProjectsPopUp>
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
                    label='Add Project'
                    onClick={() => setAddProjectVisible(true)}
                ></Button>
            </div>
            <DataTable
                value={projects.filter((el) => el.name.startsWith(searchTerm))}
                paginator
                rows={10}
                header={header}
                tableStyle={{ minWidth: '50rem' }}
                onRowClick={(e: DataTableRowClickEvent) => 
                    open(e.data as Project)
                }
                rowClassName={() => 'hover:text-primary hover:cursor-pointer'}
            >
                <Column field='name' header='Name' sortable filter></Column>
                <Column
                    field='projectType'
                    header='Type'
                    sortable
                    filter
                    body={projectTypeBodyTemplate}
                />
                <Column
                    header='Street'
                    field='address.street'
                    sortable
                    filter
                />
                <Column
                    header='Extra Info'
                    field='address.extraInfo'
                    sortable
                    filter
                />
                <Column
                    header='Postcode'
                    field='address.postCode'
                    sortable
                    filter
                />
                <Column header='City' field='address.city' sortable filter />
                <Column
                    header='Property'
                    field='propertyName'
                    sortable
                    filter
                ></Column>
            </DataTable>
        </div>
    );
};

export default CustomerProjects;
