import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ProjectTypeDependentFields } from './project-type-dependent-fields';
import { useState } from 'react';
import { InputTextarea } from 'primereact/inputtextarea';
import { FloatLabel } from 'primereact/floatlabel';
import { useEffect } from 'react';
import { ConfirmPopup } from 'primereact/confirmpopup';
import { http } from '../../../services/http';
import { useToast } from '../../utils/ToastProvider';
import type { Project } from '../../types/Project';
import { Card } from 'primereact/card';
import { useParams } from 'react-router-dom';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { HouseOwner } from '../../types/HouseOwner';


interface ProjectDetailsProps {
    energyConsultantView?: boolean;
}

export const ProjectDetails: React.FC<ProjectDetailsProps> = ({
    energyConsultantView = false,
}) => {
    const { showToast } = useToast();

    const [editMode, setEditMode] = useState(false); // State to manage edit mode

    const [project, setProject] = useState<Project | null>(null);
    const [originalProject, setOriginalProject] = useState<Project | null>(null);
    const [houseowner, setHouseowner] = useState<HouseOwner | null>(null);

    const deleteButton = useRef(null);
    const [deletePopupVisible, setDeletePopupVisible] = useState(false);

    const [showError, setShowError] = useState(false);

    const { id } = useParams();
    const getProjectFromBackend = async () => {
        try {
            let project: Project;
            if (energyConsultantView) {
                project = await http.get<Project>(`/projects/${id}`);
            } else {
                project = await http.get<Project>(
                    `/houseowner-portal/me/projects/${id}`,
                );
            }

            setProject(project);
            setOriginalProject(project);
        } catch (error) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Could not fetch project details.',
                life: 3000,
            });
        }
    };

    // Fetch houseowner information (only for energy consultant view)
    const fetchHouseowner = async () => {
        if (!project?.houseOwner || !energyConsultantView) return;
        try {
            const houseownerData = await http.get<HouseOwner>(
                `/houseowners/${project.houseOwner}`,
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


    useEffect(() => {
        getProjectFromBackend();
    }, []);
    useEffect(() => {
        if (project && energyConsultantView) {
            fetchHouseowner();
        }
    }, [project, energyConsultantView]);

    if (!project) {
        return <div>Loading...</div>; // or handle the case where project is not available
    }

    const handleChangeName = (name: string) => {
        setProject((prev: any) => ({ ...prev, name: name }));
    };
    const handleChangeIndividualNote = (note: string) => {
        setProject((prev: any) => ({ ...prev, individualNote: note }));
    };

    const handleDeleteClick = () => {
        http.delete(`/projects/${project._id}`)
            .then(() => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The project has been deleted successfully.`,
                    life: 3000,
                });
                // redirect to customer projects page
                window.location.href = `/app/customer/details?id=${project.houseOwner}#projects`;
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The project could not be deleted.`,
                    life: 3000,
                });
            });
    };

    const handleSaveProject = () => {
        if (!project.name) {
            setShowError(true);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `Please fill in a name.`,
                life: 3000,
            });
            return;
        }

        setShowError(false);

        http.put<Project>(`/projects/${project._id}`, project)
            .then((project) => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The project has been edited successfully.`,
                    life: 3000,
                });
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The project could not be edited.`,
                    life: 3000,
                });
            });

        // After saving, exit edit mode
        setEditMode(false);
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
                            <span className=''>Project details</span>
                            {energyConsultantView &&
                                (!editMode ? (
                                    <div className='flex gap-2'>
                                        <Button
                                            icon='pi pi-pencil'
                                            label='Edit'
                                            onClick={() => setEditMode(true)}
                                        />
                                        <Button
                                            ref={deleteButton}
                                            icon='pi pi-trash'
                                            severity='danger'
                                            className='p-button-danger'
                                            aria-label='Delete'
                                            onClick={() =>
                                                setDeletePopupVisible(true)
                                            }
                                        />
                                        <ConfirmPopup
                                            acceptClassName='p-button-danger'
                                            target={deleteButton.current!}
                                            visible={deletePopupVisible}
                                            onHide={() =>
                                                setDeletePopupVisible(false)
                                            }
                                            message={`Are you sure you want to remove this Project?`}
                                            icon='pi pi-exclamation-triangle'
                                            defaultFocus='reject'
                                            accept={() => {
                                                handleDeleteClick();
                                                setDeletePopupVisible(false);
                                            }}
                                            reject={() =>
                                                setDeletePopupVisible(false)
                                            }
                                        />
                                    </div>
                                ) : (
                                    <div className='flex gap-2'>
                                        <Button
                                            icon='pi pi-check'
                                            label='Save'
                                            severity='success'
                                            onClick={() => {
                                                // handle save logic here
                                                handleSaveProject();
                                            }}
                                        />
                                        <Button
                                            icon='pi pi-times'
                                            label='Cancel'
                                            severity='secondary'
                                            onClick={() => {
                                                setEditMode(false);
                                                setProject(originalProject);
                                            }}
                                        />
                                    </div>
                                ))}
                        </div>
                    }
                    subTitle={
                        energyConsultantView &&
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
                                        This project belongs to{' '}
                                        <Link
                                            className='text-blue-600 hover:underline'
                                            to={`/app/customer/details?id=${houseowner._id}`}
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
                    <div className='flex w-full gap-4'>
                        <span className='p-float-label flex-1'>
                            <InputText
                                id='property'
                                value={project.name}
                                disabled
                                readOnly
                                className='w-full'
                            />
                            <label htmlFor='property'>Property</label>
                        </span>
                        <span className='p-float-label flex-1'>
                            <InputText
                                id='type'
                                value={project.projectType}
                                disabled
                                readOnly
                                className='w-full'
                            />
                            <label htmlFor='type'>Project Type</label>
                        </span>
                    </div>

                    <div className='mt-10'>
                        <ProjectTypeDependentFields
                            projectParam={project}
                            editMode={editMode}
                            onProjectChange={(updatedProject) =>
                                setProject(updatedProject)
                            }
                        />
                    </div>

                    <div className='mt-10'>
                        <FloatLabel>
                            <label htmlFor='individualNote'>
                                Individual Notes
                            </label>
                            <InputTextarea
                                id='individualNote'
                                disabled={!editMode}
                                value={project.individualNote}
                                onChange={(e) =>
                                    handleChangeIndividualNote(e.target.value)
                                }
                                rows={3}
                                className='w-full'
                            />
                        </FloatLabel>
                    </div>

                    <div className='mt-10 flex gap-x-2'>
                        <FloatLabel>
                            <InputText
                                value={project.name}
                                keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s]/}
                                className={`flex-grow ${showError && !project.name ? 'p-invalid' : ''}`}
                                disabled={!editMode}
                                id='name'
                                name='name'
                                onChange={(e) => {
                                    handleChangeName(e.target.value);
                                }}
                                onBlur={(element) => {
                                    const input = element.target.value.replace(
                                        /^\s+|\s+$/,
                                        '',
                                    );
                                    handleChangeName(input);
                                }}
                            ></InputText>
                            <label htmlFor='name'>Name*</label>
                        </FloatLabel>
                    </div>
                </Card>
            </div>
        </div>
    );
};
