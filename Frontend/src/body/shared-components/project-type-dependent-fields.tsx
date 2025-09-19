import { FloatLabel } from "primereact/floatlabel";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { SelectButton } from "primereact/selectbutton";
import { useEffect, useState } from "react";
import type { HeatPumpConfiguration } from "../../types/HeatPumpConfiguration";
import type { Project } from "../../types/Project";
import type { PVArea } from "../../types/PhotovoltaikConfiguration";


interface ProjectTypeDependentFieldsProps {
    projectParam: Project;
    editMode: boolean; // Optional prop to toggle edit mode
    onProjectChange: (updatedProject: Project) => void
}

export const ProjectTypeDependentFields: React.FC<ProjectTypeDependentFieldsProps> = ({ projectParam, editMode, onProjectChange }) => {

    const [selectedHeatPumpOption, setSelectedHeatPumpOption] = useState<
        string[] | null
    >([]);
    const heatpumpOptions = [{ value: 'Heating' }, { value: 'Drinking Water' }];

    const [project, setProject] = useState<Project>(projectParam);

    useEffect(() => {
        onProjectChange(project);
        if (
            project.projectType == 'Heatpump' &&
            project.heatPumpConfiguration
        ) {
            setSelectedHeatPumpOption(project.heatPumpConfiguration.heatPumpUsage);
        }
    }, [project]) 


    const handlePVAreaChange = (
        index: number,
        field: keyof PVArea,
        value: number | string,
    ) => {
        setProject((prev) => {
            if (!prev.photovoltaikConfiguration) return prev; // safety check

            // Clone old areas
            const newAreas = [...prev.photovoltaikConfiguration.areas];

            // Update specific field of the area at index
            newAreas[index] = {
                ...newAreas[index],
                [field]:
                    typeof value === 'string' && field === 'orientation'
                        ? orientationStringToDegrees(value)
                        : value,
            };

            return {
                ...prev,
                photovoltaikConfiguration: {
                    ...prev.photovoltaikConfiguration,
                    areas: newAreas,
                },
            };
        });
    };

    const handleStorageCapacityChange = (value: number | undefined) => {
        setProject((prev) => ({
            ...prev,
            photovoltaikConfiguration: {
                ...prev.photovoltaikConfiguration!,
                storage: {
                    capacityKWh: value ?? 0,
                },
            },
        }));
    };
    const removePVArea = () => {
        setProject((prev) => ({
            ...prev,
            photovoltaikConfiguration: {
                areas: (prev.photovoltaikConfiguration?.areas ?? []).slice(
                    0,
                    -1,
                ),
                storage: prev.photovoltaikConfiguration?.storage ?? undefined,
            },
        }));
    };
    const addPVArea = (e: any) => {
        setProject((prev) => ({
            ...prev,
            photovoltaikConfiguration: {
                areas: [
                    ...(prev.photovoltaikConfiguration?.areas ?? []),
                    {
                        peakPowerKW: 7.5,
                        orientation: 180,
                        inclination: 40,
                    },
                ],
                storage: prev.photovoltaikConfiguration?.storage ?? undefined,
            },
        }));
    };
    const toggleStorage = () => {
        setProject((prev) => {
            const hasStorage =
                prev.photovoltaikConfiguration?.storage !== undefined;

            return {
                ...prev,
                photovoltaikConfiguration: {
                    ...prev.photovoltaikConfiguration!,
                    storage: hasStorage ? undefined : { capacityKWh: 5 }, // default storage when adding
                },
            };
        });
    };

    const handleBalconyAreaChange = (
        field: keyof PVArea,
        value: number | string,
    ) => {
        setProject((prev) => {
            if (!prev.balconySolarConfiguration) return prev; // safety check

            return {
                ...prev,
                balconySolarConfiguration: {
                    ...prev.balconySolarConfiguration,
                    area: {
                        ...prev.balconySolarConfiguration.area,
                        [field]:
                            field === 'orientation' && typeof value === 'string'
                                ? orientationStringToDegrees(value)
                                : value,
                    },
                },
            };
        });
    };

    const handleBalconyStorageCapacityChange = (value: number | undefined) => {
        setProject((prev) => ({
            ...prev,
            balconySolarConfiguration: {
                ...prev.balconySolarConfiguration!,
                storage: {
                    capacityKWh: value ?? 0,
                },
            },
        }));
    };
    const toggleBalconyStorage = () => {
        setProject((prev) => {
            const hasStorage =
                prev.balconySolarConfiguration?.storage !== undefined;

            return {
                ...prev,
                balconySolarConfiguration: {
                    ...prev.balconySolarConfiguration!,
                    storage: hasStorage ? undefined : { capacityKWh: 1.5 }, // default storage when adding
                },
            };
        });
    };

    const toggleHeatPumpStorage = () => {
        setProject((prev) => {
            const hasStorage =
                prev.heatPumpConfiguration?.hotWaterTank !== undefined;

            return {
                ...prev,
                heatPumpConfiguration: {
                    ...prev.heatPumpConfiguration!,
                    hotWaterTank: hasStorage ? undefined : { capacityKWh: 100 }, // default storage when adding
                },
            };
        });
    };

    const handleHeatPumpFieldChange = (
        field: keyof HeatPumpConfiguration,
        value: number | string,
    ) => {
        setProject((prev) => {
            if (!prev.heatPumpConfiguration) return prev; // safety check

            return {
                ...prev,
                heatPumpConfiguration: {
                    ...prev.heatPumpConfiguration,
                    [field]: value,
                },
            };
        });
    };

    const handleSecectedHeatPumpOptionChange = (e: any) => {
        setSelectedHeatPumpOption(e.value);
        setProject((prev) => {
            if (!prev.heatPumpConfiguration) return prev;
            return {
                ...prev,
                heatPumpConfiguration: {
                    ...prev.heatPumpConfiguration,
                    heatPumpUsage: e.value ?? [],
                },
            };
        });
    };


    const degreesToOrientationString = (degrees: number): string => {
        switch (degrees) {
            case 180:
                return 'South';
            case 270:
                return 'West';
            case 90:
                return 'East';
            case 135:
                return 'South-East';
            case 225:
                return 'South-West';
            default:
                return 'South';
        }
    };
    const orientationStringToDegrees = (orientation: string): number => {
        switch (orientation) {
            case 'South':
                return 180;
            case 'West':
                return 270;
            case 'East':
                return 90;
            case 'South-East':
                return 135;
            case 'South-West':
                return 225;
            default:
                return 180; // fallback
        }
    };

    const renderTypeSpecificFields = () => {
            switch (project.projectType) {
                case 'Photovoltaik':
                    return (
                        <div className='flex w-full flex-col gap-y-6'>
                            <p className='font-bold'>
                                Photovoltaik System Specifications:
                            </p>
                            <div>
                                {/** for each area in photovoltaicConfiguration.areas */}
                                {project.photovoltaikConfiguration?.areas.map(
                                    (area, index) => (
                                        <div
                                            key={index}
                                            className='grid grid-cols-3 gap-x-4 mt-4'
                                        >
                                            <div className='w-full'>
                                                <FloatLabel>
                                                    {index === 0 && (
                                                        <label
                                                            htmlFor={`peakPowerKW-${index}`}
                                                            className='mb-1 w-full font-medium'
                                                        >
                                                            KW Peak
                                                        </label>
                                                    )}
                                                    <InputNumber
                                                        inputId={`peakPowerKW-${index}`}
                                                        placeholder='KW Peak'
                                                        value={area.peakPowerKW}
                                                        disabled={!editMode}
                                                        onValueChange={(e) =>
                                                            handlePVAreaChange(
                                                                index,
                                                                'peakPowerKW',
                                                                e.value ?? 0,
                                                            )
                                                        }
                                                        mode='decimal'
                                                        minFractionDigits={0}
                                                        maxFractionDigits={2}
                                                        className='w-full'
                                                        inputClassName='w-full'
                                                    />
                                                </FloatLabel>
                                            </div>
    
                                            <div className='w-full'>
                                                <FloatLabel>
                                                    {index === 0 && (
                                                        <label
                                                            htmlFor={`orientation-${index}`}
                                                            className='mb-1 font-medium'
                                                        >
                                                            Orientation
                                                        </label>
                                                    )}
                                                    <Dropdown
                                                        inputId={`orientation-${index}`}
                                                        name={`orientation-${index}`}
                                                        value={degreesToOrientationString(
                                                            area.orientation,
                                                        )}
                                                        disabled={!editMode}
                                                        options={[
                                                            'South',
                                                            'West',
                                                            'East',
                                                            'South-East',
                                                            'South-West',
                                                        ]}
                                                        placeholder='Orientation (South)'
                                                        className='w-full'
                                                        onChange={(e) =>
                                                            handlePVAreaChange(
                                                                index,
                                                                'orientation',
                                                                e.value ?? 'South',
                                                            )
                                                        }
                                                    />
                                                </FloatLabel>
                                            </div>
    
                                            <div className='w-full'>
                                                <FloatLabel className='flex justify-baseline gap-x-4'>
                                                    {index === 0 && (
                                                        <label
                                                            htmlFor={`inclination-${index}`}
                                                            className='mb-1 font-medium'
                                                        >
                                                            Inclination (°)
                                                        </label>
                                                    )}
                                                    <InputNumber
                                                        inputId={`inclination-${index}`}
                                                        value={area.inclination}
                                                        placeholder='Inclination (30)'
                                                        disabled={!editMode}
                                                        onValueChange={(e) =>
                                                            handlePVAreaChange(
                                                                index,
                                                                'inclination',
                                                                e.value ?? 30,
                                                            )
                                                        }
                                                        mode='decimal'
                                                        minFractionDigits={0}
                                                        maxFractionDigits={2}
                                                        className='w-full'
                                                        inputClassName='w-full'
                                                    />
                                                </FloatLabel>
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
    
                            {project.photovoltaikConfiguration?.storage && (
                                <div className='mt-4 flex gap-x-4'>
                                    <div className='flex flex-col'>
                                        <FloatLabel className='flex justify-baseline gap-x-4'>
                                            <label
                                                htmlFor='storageCapacity'
                                                className='mb-1 font-medium'
                                            >
                                                Storage Capacity (kWh)
                                            </label>
                                            <InputNumber
                                                inputId='storageCapacity'
                                                value={
                                                    project.photovoltaikConfiguration
                                                        .storage.capacityKWh
                                                }
                                                disabled={!editMode}
                                                placeholder='Storage Capacity (kWh)'
                                                onValueChange={(e) =>
                                                    handleStorageCapacityChange(
                                                        e.value ?? 0,
                                                    )
                                                }
                                                mode='decimal'
                                                minFractionDigits={0}
                                                maxFractionDigits={2}
                                            />
                                        </FloatLabel>
                                    </div>
                                </div>
                            )}
    
                            <div className='flex items-center gap-x-4'>
                                {editMode && (
                                    <>
                                    <Button
                                        className='w-fit'
                                        icon='pi pi-plus'
                                        label='Area'
                                        onClick={addPVArea}
                                    ></Button>
                                    <Button
                                        className='w-fit'
                                        icon='pi pi-minus'
                                        label='Area'
                                        onClick={() => removePVArea()}
                                    ></Button>
                                    <Button
                                        className='w-fit'
                                        icon={
                                            project.photovoltaikConfiguration?.storage
                                                ? 'pi pi-trash'
                                                : 'pi pi-plus'
                                        }
                                        label={
                                            project.photovoltaikConfiguration?.storage
                                                ? 'Remove Storage'
                                                : 'Add Storage'
                                        }
                                        onClick={toggleStorage}
                                    />
                                </>
                                )}  
                            </div>
                        </div>
                    );
                case 'Balcony Solar':
                    return (
                        <div className='flex flex-col gap-y-6'>
                            <p className='font-bold'>
                                Balcony Solar Specifications:
                            </p>
                            {/** for each area in photovoltaicConfiguration.areas */}
                            <div className='flex w-full gap-x-4'>
                                <div className='flex basis-1/3 flex-col'>
                                    <FloatLabel className='w-full'>
                                        <label
                                            htmlFor={`b_peakPowerKW`}
                                            className='mb-1 font-medium'
                                        >
                                            KW Peak
                                        </label>
                                        <InputNumber
                                            inputId={`b_peakPowerKW`}
                                            placeholder='KW Peak'
                                            disabled={!editMode}
                                            value={
                                                project.balconySolarConfiguration?.area
                                                    ?.peakPowerKW
                                            }
                                            onValueChange={(e) =>
                                                handleBalconyAreaChange(
                                                    'peakPowerKW',
                                                    e.value ?? 0,
                                                )
                                            }
                                            mode='decimal'
                                            minFractionDigits={0}
                                            maxFractionDigits={2}
                                            className='w-full'
                                            inputClassName='w-full'
                                        />
                                    </FloatLabel>
                                </div>
    
                                <div className='flex basis-1/3 flex-col'>
                                    <FloatLabel>
                                        <label
                                            htmlFor={`b_orientation`}
                                            className='mb-1 font-medium'
                                        >
                                            Orientation
                                        </label>
                                        <Dropdown
                                            inputId={`b_orientation`}
                                            name={`b_orientation`}
                                            value={degreesToOrientationString(
                                                project.balconySolarConfiguration?.area
                                                    ?.orientation ?? 180,
                                            )}
                                            disabled={!editMode}
                                            onChange={(e) =>
                                                handleBalconyAreaChange(
                                                    'orientation',
                                                    e.value ?? 'West',
                                                )
                                            }
                                            options={[
                                                'South',
                                                'West',
                                                'East',
                                                'South-East',
                                                'South-West',
                                            ]}
                                            placeholder='Orientation'
                                            className='w-full'
                                        />
                                    </FloatLabel>
                                </div>
    
                                <div className='flex basis-1/3 flex-col'>
                                    <FloatLabel>
                                        <label
                                            htmlFor={`b_inclination`}
                                            className='mb-1 font-medium'
                                        >
                                            Inclination (°)
                                        </label>
                                        <InputNumber
                                            inputId={`b_inclination`}
                                            placeholder='Inclination (30)'
                                            disabled={!editMode}
                                            value={
                                                project.balconySolarConfiguration?.area
                                                    ?.inclination
                                            }
                                            onValueChange={(e) =>
                                                handleBalconyAreaChange(
                                                    'inclination',
                                                    e.value ?? 30,
                                                )
                                            }
                                            mode='decimal'
                                            minFractionDigits={0}
                                            maxFractionDigits={2}
                                            className='w-full'
                                            inputClassName='w-full'
                                        />
                                    </FloatLabel>
                                </div>
                            </div>
    
                            {project.balconySolarConfiguration?.storage && (
                                <div className='mt-4 flex gap-x-4'>
                                    <div className='flex flex-col'>
                                        <FloatLabel>
                                            <label
                                                htmlFor='storageCapacity'
                                                className='mb-1 font-medium'
                                            >
                                                Storage Capacity (kWh)
                                            </label>
                                            <InputNumber
                                                inputId='storageCapacity'
                                                value={
                                                    project.balconySolarConfiguration
                                                        .storage.capacityKWh
                                                }
                                                disabled={!editMode}
                                                placeholder='Storage Capacity (kWh)'
                                                onValueChange={(e) =>
                                                    handleBalconyStorageCapacityChange(
                                                        e.value ?? 0,
                                                    )
                                                }
                                                mode='decimal'
                                                minFractionDigits={0}
                                                maxFractionDigits={2}
                                            />
                                        </FloatLabel>
                                    </div>
                                </div>
                            )}
    
                            <div className='flex gap-x-4'>
                            {editMode && (
                                <Button
                                    className='w-fit'
                                    icon={
                                        project.balconySolarConfiguration?.storage
                                            ? 'pi pi-trash'
                                            : 'pi pi-plus'
                                    }
                                    label={
                                        project.balconySolarConfiguration?.storage
                                            ? 'Remove Storage'
                                            : 'Add Storage'
                                    }
                                    onClick={toggleBalconyStorage}
                                />
                            )}
                            </div>
                        </div>
                    );
                case 'Heatpump':
                    return (
                        <div className='flex flex-col gap-y-6'>
                            <p className='font-bold'>Heatpump Specifications:</p>
                                <label
                                    className='font-medium'
                                    htmlFor='heatUsedFor'
                                >
                                    Heat used for:
                                </label>
                                <SelectButton
                                    id='heatUsedFor'
                                    value={selectedHeatPumpOption}
                                    disabled={!editMode}
                                    onChange={(e) =>
                                        handleSecectedHeatPumpOptionChange(e)
                                    }
                                    options={heatpumpOptions}
                                    optionLabel='value'
                                    className='font-normal'
                                    multiple={true}
                                />
    
                            {/** for each area in photovoltaicConfiguration.areas */}
                            <div className='mt-4 flex gap-x-4'>
                                <div className='flex basis-1/3 flex-col'>
                                    <FloatLabel>
                                        <label
                                            htmlFor={`b_peakPowerKW`}
                                            className='mb-1 font-medium'
                                        >
                                            KW Peak
                                        </label>
                                        <InputNumber
                                            inputId={`h_peakPowerKW`}
                                            value={
                                                project.heatPumpConfiguration?.powerKW
                                            }
                                            disabled={!editMode}
                                            onValueChange={(e) =>
                                                handleHeatPumpFieldChange(
                                                    'powerKW',
                                                    e.value ?? 0,
                                                )
                                            }
                                            mode='decimal'
                                            minFractionDigits={0}
                                            maxFractionDigits={2}
                                        />
                                    </FloatLabel>
                                </div>
    
                                <div className='flex basis-2/3 flex-col'>
                                    <FloatLabel>
                                        <label
                                            htmlFor={`b_peakPowerKW`}
                                            className='mb-1 font-medium'
                                        >
                                            Product Name or Model
                                        </label>
                                        <InputText
                                            id={`h_heatPumpModel`}
                                            value={
                                                project.heatPumpConfiguration
                                                    ?.heatPumpModel
                                            }
                                            disabled={!editMode}
                                            onChange={(e) =>
                                                handleHeatPumpFieldChange(
                                                    'heatPumpModel',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </FloatLabel>
                                </div>
                            </div>
    
                            {project.heatPumpConfiguration?.hotWaterTank && (
                                <div className='mt-4 flex gap-x-4'>
                                    <div className='flex flex-col'>
                                        <FloatLabel>
                                            <label
                                                htmlFor='storageCapacity'
                                                className='mb-1 font-medium'
                                            >
                                                Storage Capacity in liters
                                            </label>
                                            <InputNumber
                                                inputId='h_storageCapacity'
                                                value={
                                                    project.heatPumpConfiguration
                                                        ?.hotWaterTank?.capacityKWh
                                                }
                                                disabled={!editMode}
                                                placeholder='Storage Capacity (l)'
                                                onValueChange={(e) =>
                                                    handleBalconyStorageCapacityChange(
                                                        e.value ?? 0,
                                                    )
                                                }
                                                mode='decimal'
                                                minFractionDigits={0}
                                                maxFractionDigits={2}
                                            />
                                        </FloatLabel>
                                    </div>
                                </div>
                            )}
    
                            <div className='mt-4 flex gap-x-4'>
                                {editMode && (
                                    <Button
                                        className='w-fit'
                                        icon={
                                            project.heatPumpConfiguration?.hotWaterTank
                                                ? 'pi pi-trash'
                                                : 'pi pi-plus'
                                        }
                                        label={
                                            project.heatPumpConfiguration?.hotWaterTank
                                                ? 'Remove Hot Water Tank'
                                                : 'Add Hot Water Tank'
                                        }
                                        onClick={toggleHeatPumpStorage}
                                    />
                                )}
                            </div>
                        </div>
                    );
                default:
                    return null;
            }
        };


        return (
            <div>
                {renderTypeSpecificFields()}
            </div>
        )

}