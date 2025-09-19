import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { useEffect, useState } from 'react';
import { http } from '../../../services/http';
import type { Property } from '../../types/Property';
import { useToast } from '../../utils/ToastProvider';
import { projectTypes } from '../../types/Project';
import type { Project, ProjectType } from '../../types/Project';
import type {
    PhotovoltaikConfiguration,
    PVArea,
} from '../../types/PhotovoltaikConfiguration';
import type { BalconySolarConfiguration } from '../../types/BalconySolarConfiguration';
import type { HeatPumpConfiguration } from '../../types/HeatPumpConfiguration';
import { SelectButton } from 'primereact/selectbutton';
import { InputTextarea } from 'primereact/inputtextarea';
import { FloatLabel } from 'primereact/floatlabel';

type CustomerProjectsPopUpProps = {
    id: String;
    onSubmit: (project?: Project) => void;
    predefinedProperty?: Property;
};

const CustomerProjectsPopUp = ({
    id,
    onSubmit,
    predefinedProperty: predefinedProperty,
}: CustomerProjectsPopUpProps) => {
    const { showToast } = useToast();

    const [properties, setProperties] = useState<Property[]>([]);

    const [showError, setShowError] = useState(false);

    const fetchProperties = () => {
        http.get<Property[]>(`/properties?idHouseOwner=${id}`)
            .then((properties) => {
                setProperties(properties);
            })
            .catch((e) => {
                console.error(e);
            });
    };

    const [selectedHeatPumpOption, setSelectedHeatPumpOption] = useState<
        string[] | null
    >([]);
    const heatpumpOptions = [{ value: 'Heating' }, { value: 'Drinking Water' }];
    const handleSecectedHeatPumpOptionChange = (e: any) => {
        setSelectedHeatPumpOption(e.value);
        setForm((prev) => {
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

    useEffect(() => {
        if (!predefinedProperty) {
            fetchProperties();
        } else {
            setProperties([predefinedProperty]);
            setForm((prev) => ({
                ...prev,
                property: predefinedProperty,
            }));
        }
    }, []);

    const [form, setForm] = useState<{
        property: Property;
        name: string;
        projectType: ProjectType | undefined;
        individualNote?: string;
        photovoltaikConfiguration?: PhotovoltaikConfiguration | undefined;
        balconySolarConfiguration?: BalconySolarConfiguration | undefined;
        heatPumpConfiguration?: HeatPumpConfiguration | undefined;
    }>({
        property: {
            _id: '',
            name: '',
            address: {
                street: '',
                city: '',
                postCode: '',
                country: '',
                extraInfo: '',
                latitude: undefined,
                longitude: undefined,
            },
            houseOwner: '',
            __v: undefined,
        },
        name: '',
        projectType: undefined,
        photovoltaikConfiguration: undefined,
        balconySolarConfiguration: undefined,
    });

    const handleChangeProperty = (property: Property) => {
        setForm((prev) => ({ ...prev, property: property }));
    };

    const handleChangeName = (name: string) => {
        setForm((prev) => ({ ...prev, name: name }));
    };

    const handleChangeIndividualNote = (note: string) => {
        setForm((prev) => ({ ...prev, individualNote: note }));
    };

    const handleProjectTypeChange = (e: any) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.value ?? e.target.value,
        }));
        // check if the projectType was changed changed to Photovoltaik
        if (e.value === 'Photovoltaik') {
            setForm((prev) => ({
                ...prev,
                photovoltaikConfiguration: {
                    areas: [
                        {
                            peakPowerKW: 7.5,
                            orientation: 180, // default to south-east
                            inclination: 40, // default inclination
                        },
                    ],
                    storage: undefined,
                },
            }));
        } else if (e.value === 'Balcony Solar') {
            setForm((prev) => ({
                ...prev,
                balconySolarConfiguration: {
                    area: {
                        peakPowerKW: 0.8,
                        orientation: 180, // default to south
                        inclination: 40, // default inclination
                    },
                    storage: undefined,
                },
            }));
        } else if (e.value === 'Heatpump') {
            setForm((prev) => ({
                ...prev,
                heatPumpConfiguration: {
                    powerKW: 15,
                    heatPumpModel: 'Model of the Heatpump',
                    heatPumpUsage: selectedHeatPumpOption ?? [],
                    hotWaterTank: undefined,
                },
            }));
        }
    };

    const addPVArea = (e: any) => {
        setForm((prev) => ({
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
    const removePVArea = () => {
        setForm((prev) => ({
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

    const handlePVAreaChange = (
        index: number,
        field: keyof PVArea,
        value: number | string,
    ) => {
        setForm((prev) => {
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

    const toggleStorage = () => {
        setForm((prev) => {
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

    const handleStorageCapacityChange = (value: number | undefined) => {
        setForm((prev) => ({
            ...prev,
            photovoltaikConfiguration: {
                ...prev.photovoltaikConfiguration!,
                storage: {
                    capacityKWh: value ?? 0,
                },
            },
        }));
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

    const handleBalconyAreaChange = (
        field: keyof PVArea,
        value: number | string,
    ) => {
        setForm((prev) => {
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
        setForm((prev) => ({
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
        setForm((prev) => {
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
        setForm((prev) => {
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
        setForm((prev) => {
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

    const renderTypeSpecificFields = () => {
        switch (form.projectType) {
            case 'Photovoltaik':
                return (
                    <div className='flex w-full flex-col gap-y-6'>
                        <p className='font-bold'>
                            Photovoltaik System Specifications:
                        </p>
                        <div>
                            {/** for each area in photovoltaicConfiguration.areas */}
                            {form.photovoltaikConfiguration?.areas.map(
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

                        {form.photovoltaikConfiguration?.storage && (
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
                                                form.photovoltaikConfiguration
                                                    .storage.capacityKWh
                                            }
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
                                    form.photovoltaikConfiguration?.storage
                                        ? 'pi pi-trash'
                                        : 'pi pi-plus'
                                }
                                label={
                                    form.photovoltaikConfiguration?.storage
                                        ? 'Remove Storage'
                                        : 'Add Storage'
                                }
                                onClick={toggleStorage}
                            />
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
                                        value={
                                            form.balconySolarConfiguration?.area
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
                                            form.balconySolarConfiguration?.area
                                                ?.orientation ?? 180,
                                        )}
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
                                        value={
                                            form.balconySolarConfiguration?.area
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

                        {form.balconySolarConfiguration?.storage && (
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
                                                form.balconySolarConfiguration
                                                    .storage.capacityKWh
                                            }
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
                            <Button
                                className='w-fit'
                                icon={
                                    form.balconySolarConfiguration?.storage
                                        ? 'pi pi-trash'
                                        : 'pi pi-plus'
                                }
                                label={
                                    form.balconySolarConfiguration?.storage
                                        ? 'Remove Storage'
                                        : 'Add Storage'
                                }
                                onClick={toggleBalconyStorage}
                            />
                        </div>
                    </div>
                );
            case 'Heatpump':
                return (
                    <div className='flex flex-col gap-y-6'>
                        <p className='font-bold'>Heatpump Specifications:</p>
                        <FloatLabel>
                            <label
                                className='font-medium'
                                htmlFor='heatUsedFor'
                            >
                                Heat used for:
                            </label>
                            <SelectButton
                                id='heatUsedFor'
                                value={selectedHeatPumpOption}
                                onChange={(e) =>
                                    handleSecectedHeatPumpOptionChange(e)
                                }
                                options={heatpumpOptions}
                                optionLabel='value'
                                className='font-normal'
                                multiple={true}
                            />
                        </FloatLabel>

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
                                            form.heatPumpConfiguration?.powerKW
                                        }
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
                                            form.heatPumpConfiguration
                                                ?.heatPumpModel
                                        }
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

                        {form.heatPumpConfiguration?.hotWaterTank && (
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
                                                form.heatPumpConfiguration
                                                    ?.hotWaterTank?.capacityKWh
                                            }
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
                            <Button
                                className='w-fit'
                                icon={
                                    form.heatPumpConfiguration?.hotWaterTank
                                        ? 'pi pi-trash'
                                        : 'pi pi-plus'
                                }
                                label={
                                    form.heatPumpConfiguration?.hotWaterTank
                                        ? 'Remove Hot Water Tank'
                                        : 'Add Hot Water Tank'
                                }
                                onClick={toggleHeatPumpStorage}
                            />
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const handleSubmit = () => {
        const body = {
            name: form.name,
            address: form.property.address,
            houseOwner: id,
            property: form.property._id,
            individualNote: form.individualNote,
            projectType: form.projectType,
            ...(form.projectType === 'Photovoltaik' && {
                photovoltaikConfiguration: form.photovoltaikConfiguration,
            }),
            ...(form.projectType === 'Balcony Solar' && {
                balconySolarConfiguration: form.balconySolarConfiguration,
            }),
            ...(form.projectType === 'Heatpump' && {
                heatPumpConfiguration: form.heatPumpConfiguration,
            }),
        };

        const hasRequired = form.property && form.projectType && form.name;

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

        // check for required fields
        if (!form.property._id || !form.name || !form.projectType) {
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `Please fill in all required fields.`,
                life: 3000,
            });
            return;
        }

        http.post<Project>(`/projects`, body)
            .then((project) => {
                showToast({
                    severity: 'success',
                    summary: 'Success!',
                    detail: `The project has been created successfully.`,
                    life: 3000,
                });
                onSubmit(project);
            })
            .catch(() => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `The project could not be created.`,
                    life: 3000,
                });
                onSubmit();
            });
    };

    return (
        <div>
            <div className='flex flex-col gap-y-6 pt-6'>
                <div className='flex w-full'>
                    <FloatLabel className='w-full'>
                        <Dropdown
                            className={`md:w-14rem w-full ${showError && !form.property?.name ? 'p-invalid' : ''}`}
                            id='property'
                            name='property'
                            value={form.property._id ? form.property : null}
                            options={properties.map((p) => ({
                                label: p.name,
                                value: p,
                            }))}
                            disabled={predefinedProperty ? true : false}
                            onChange={(e) =>
                                handleChangeProperty(e.target.value)
                            }
                        ></Dropdown>
                        <label htmlFor='property'>Select a property*</label>
                    </FloatLabel>
                </div>

                <FloatLabel className='mt-3 w-full'>
                    <Dropdown
                        className={`w-full ${showError && !form.projectType ? 'p-invalid' : ''}`}
                        id='projectType'
                        name='projectType'
                        value={form.projectType}
                        options={projectTypes}
                        onChange={handleProjectTypeChange}
                    />
                    <label htmlFor='projectType'>Select a project type*</label>
                </FloatLabel>

                {/* Conditionally render fields */}
                <div className='w-full'>{renderTypeSpecificFields()}</div>

                <div className='mt-10'>
                    <FloatLabel>
                        <label htmlFor='individualNote'>Individual Notes</label>
                        <InputTextarea
                            id='individualNote'
                            value={form.individualNote}
                            onChange={(e) =>
                                handleChangeIndividualNote(e.target.value)
                            }
                            rows={3}
                            className='w-full'
                        />
                    </FloatLabel>
                </div>

                <div className='flex gap-x-2'>
                    <FloatLabel>
                        <InputText
                            keyfilter={/[a-zA-ZäöüßÄÖÜ0-9\s]/}
                            className={`flex-grow ${showError && !form.name ? 'p-invalid' : ''}`}
                            id='name'
                            name='name'
                            value={form.name}
                            onChange={(e) => {
                                handleChangeName(e.target.value);
                            }}
                            onBlur={(e) => {
                                const input = e.target.value.replace(
                                    /^\s+|\s+$/,
                                    '',
                                );
                                handleChangeName(input);
                            }}
                        ></InputText>
                        <label htmlFor='name'>Name*</label>
                    </FloatLabel>
                    <Button
                        className='w-fit'
                        icon='pi pi-check'
                        label='Create'
                        onClick={handleSubmit}
                    ></Button>
                </div>
            </div>
        </div>
    );
};

export default CustomerProjectsPopUp;
