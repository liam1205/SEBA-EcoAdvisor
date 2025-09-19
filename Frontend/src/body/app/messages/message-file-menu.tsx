import { useRef, useState } from 'react';
import type { Document } from '../../../types/Document';
import type { Menu as MenuType } from 'primereact/menu';
import type { MenuItem } from 'primereact/menuitem';
import { Menu } from 'primereact/menu';
import { Dialog } from 'primereact/dialog';
import type { Project } from '../../../types/Project';
import { http } from '../../../../services/http';
import { FloatLabel } from 'primereact/floatlabel';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import type { HouseOwner } from '../../../types/HouseOwner';
import { useSpinner } from '../../../utils/SpinnerProvider';
import { useToast } from '../../../utils/ToastProvider';
import type { Property } from '../../../types/Property';

type MessageFileMenuProps = {
    houseownerId: string;
    messageId: string;
};

const MessageFileMenu: React.FC<MessageFileMenuProps> = ({
    houseownerId,
    messageId,
}) => {
    const menuRef = useRef<MenuType>(null);
    const [addToProjectDialogVisible, setAddToProjectDialogVisible] =
        useState(false);

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProject, setSelectedProject] = useState<Project | null>(
        null,
    );
    const [addToPropertyDialogVisible, setAddToPropertyDialogVisible] =
        useState(false);

    const [properties, setProperties] = useState<Property[]>([]);
    const [selectedProperty, setSelectedProperty] = useState<Property | null>(
        null,
    );
    const [houseowner, setHouseowner] = useState<HouseOwner | null>(null);
    const { showSpinner, hideSpinner } = useSpinner();
    const { showToast } = useToast();
    const [showError, setShowError] = useState(false);

    const fetchHouseownerProjects = async () => {
        try {
            const houseownerProjects = await http.get<Project[]>(
                `/projects/?idHouseOwner=${houseownerId}`,
            );
            setProjects(houseownerProjects);
        } catch (error) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to fetch projects',
            });
        }
    };

    const fetchHouseowner = async () => {
        try {
            const houseowner = await http.get<HouseOwner>(
                `/houseowners/${houseownerId}`,
            );
            setHouseowner(houseowner);
        } catch (error) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to fetch houseowner',
            });
        }
    };

    const fetchHouseownerProperties = async () => {
        try {
            const houseownerProperties = await http.get<Property[]>(
                `/properties/?idHouseOwner=${houseownerId}`,
            );
            setProperties(houseownerProperties);
        } catch (error) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to fetch properties',
            });
        }
    };

    const handleClickMenu = (event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
        if (menuRef.current) {
            menuRef.current.toggle(event);
        }
    };

    const handleChangeProject = (change: Project) => {
        setSelectedProject(change);
    };

    const handleSubmitProject = () => {
        if (!selectedProject) {
            setShowError(true);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `Please select a project.`,
                life: 3000,
            });
            return;
        }

        http.post<Document>('/documents/from-message', {
            houseownerId: houseownerId,
            projectId: selectedProject._id,
            messageId: messageId,
        })
            .then(() => {
                showToast({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'File added to project successfully',
                });
                setShowError(false);
                setAddToProjectDialogVisible(false);
                setSelectedProject(null);
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to add file to project, please try again',
                });
            });
    };

    const handleAddToProjectMenuClick = async () => {
        showSpinner();
        await Promise.all([fetchHouseownerProjects(), fetchHouseowner()]);
        hideSpinner();
        setAddToProjectDialogVisible(true);
    };

    const addToProjectDialog = (
        <Dialog
            className='w-1/2'
            visible={addToProjectDialogVisible}
            onHide={() => {
                if (!addToProjectDialogVisible) return;
                setAddToProjectDialogVisible(false);
                setShowError(false);
            }}
            header='Add file to project'
        >
            <div className='flex w-full pt-6'>
                <FloatLabel className='w-full'>
                    <Dropdown
                        className={`md:w-14rem w-full ${showError && !selectedProject ? 'p-invalid' : ''}`}
                        id='project'
                        value={selectedProject}
                        emptyMessage='No projects found'
                        options={projects}
                        optionLabel='name'
                        onChange={(e) => handleChangeProject(e.target.value)}
                    ></Dropdown>
                    {houseowner ? (
                        <label htmlFor='project'>{`Select a project from ${houseowner.firstname ?? ''} ${houseowner.lastname ?? ''}`}</label>
                    ) : (
                        <label htmlFor='project'>{`Select a project`}</label>
                    )}
                </FloatLabel>
            </div>
            <div className='mt-6 flex justify-end'>
                <Button
                    icon='pi pi-check'
                    label='Add to project'
                    onClick={handleSubmitProject}
                />
            </div>
        </Dialog>
    );

    const handleAddToPropertyMenuClick = async () => {
        showSpinner();
        await Promise.all([fetchHouseownerProperties(), fetchHouseowner()]);
        hideSpinner();
        setAddToPropertyDialogVisible(true);
    };

    const handleChangeProperty = (change: Property) => {
        setSelectedProperty(change);
    };

    const handleSubmitProperty = () => {
        if (!selectedProperty) {
            setShowError(true);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `Please select a property.`,
                life: 3000,
            });
            return;
        }

        http.post<Document>('/documents/from-message', {
            houseownerId: houseownerId,
            propertyId: selectedProperty._id,
            messageId: messageId,
        })
            .then(() => {
                showToast({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'File added to property successfully',
                });
                setShowError(false);
                setAddToPropertyDialogVisible(false);
                setSelectedProperty(null);
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to add file to property, please try again',
                });
            });
    };

    const addToPropertyDialog = (
        <Dialog
            className='w-1/2'
            visible={addToPropertyDialogVisible}
            onHide={() => {
                if (!addToPropertyDialogVisible) return;
                setAddToPropertyDialogVisible(false);
                setShowError(false);
            }}
            header='Add file to property'
        >
            <div className='flex w-full pt-6'>
                <FloatLabel className='w-full'>
                    <Dropdown
                        className={`md:w-14rem w-full ${showError && !selectedProperty ? 'p-invalid' : ''}`}
                        id='property'
                        value={selectedProperty}
                        emptyMessage='No properties found'
                        options={properties}
                        optionLabel='name'
                        onChange={(e) => handleChangeProperty(e.target.value)}
                    ></Dropdown>
                    {houseowner ? (
                        <label htmlFor='property'>{`Select a property from ${houseowner.firstname ?? ''} ${houseowner.lastname ?? ''}`}</label>
                    ) : (
                        <label htmlFor='property'>{`Select a property`}</label>
                    )}
                </FloatLabel>
            </div>
            <div className='mt-6 flex justify-end'>
                <Button
                    icon='pi pi-check'
                    label='Add to property'
                    onClick={handleSubmitProperty}
                />
            </div>
        </Dialog>
    );
    const menuItems: MenuItem[] = [
        {
            label: 'Add to Project',
            icon: 'pi pi-plus',
            command: () => {
                handleAddToProjectMenuClick();
            },
        },
        {
            label: 'Add to Property',
            icon: 'pi pi-home',
            command: () => {
                handleAddToPropertyMenuClick();
            },
        },
    ];

    return (
        <>
            {addToProjectDialog}
            {addToPropertyDialog}
            <Menu ref={menuRef} model={menuItems} popup />

            <span
                className='pi pi-ellipsis-h'
                onClick={handleClickMenu}
                style={{ cursor: 'pointer' }}
            ></span>
        </>
    );
};
export default MessageFileMenu;
