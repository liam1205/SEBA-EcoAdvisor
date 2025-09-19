import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import React, { useEffect, useState } from 'react';
import type { Project } from '../../../types/Project';
import { http } from '../../../../services/http';
import type { Property } from '../../../types/Property';
import { Card } from 'primereact/card';
import { useNavigate } from 'react-router-dom';

import { Tag } from 'primereact/tag';

const ProjectsPanel: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [projects, setProjects] = useState<Project[]>([]);

    const fetchProjects = () => {
        http.get<Project[]>('/houseowner-portal/me/projects')
            .then(async (initialProjectsData) => {
                setProjects(initialProjectsData);
                const enriched = await Promise.all(
                    initialProjectsData.map(async (project) => {
                        try {
                            const property = await http.get<Property>(
                                `/houseowner-portal/me/properties/${project.property}`,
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
                            return { ...project, propertyName: '-' };
                        }
                    }),
                );
                setProjects(enriched);
            })
            .catch((e) => {
                console.error(e);
            });
    };

    const navigate = useNavigate();

    useEffect(() => {
        fetchProjects();
    }, []);


    // Navigate to project details
    const onProjectRowClick = (event: DataTableRowClickEvent) => {
        const project = event.data as Project;
        navigate(`/houseowner-portal/project/${project._id}`, {
            state: { project },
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

    return (
        <div className='flex flex-col gap-y-4 p-2'>
            <div className='mb-4'>
                <p className='text-3xl font-bold'>Your Projects</p>
                <p className='text-sm'>See all of your projects in one place</p>
            </div>
            <Card className='border-rounded'>
                <DataTable
                    value={projects.filter((el) =>
                        el.name.includes(searchTerm),
                    )}
                    paginator
                    rows={10}
                    header={header}
                    tableStyle={{ minWidth: '50rem' }}
                    onRowClick={(e: DataTableRowClickEvent) => {
                        onProjectRowClick(e);
                    }}
                    rowClassName={() =>
                        'hover:text-primary hover:cursor-pointer'
                    }
                    emptyMessage='You currently have no projects.'
                >
                    <Column field='name' header='Name' sortable filter></Column>
                    <Column
                        field='projectType'
                        header='Type'
                        body={projectTypeBodyTemplate}
                        sortable
                        filter
                    ></Column>
                    <Column
                        header='Property'
                        field='propertyName'
                        sortable
                        filter
                    ></Column>
                    <Column
                        header='Street'
                        field='address.street'
                        sortable
                        filter
                    />
                    <Column
                        header='City'
                        field='address.city'
                        sortable
                        filter
                    />
                </DataTable>
            </Card>
        </div>
    );
};

export default ProjectsPanel;
