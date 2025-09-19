import { useState, useEffect } from 'react';
import {
    GoogleMap,
    LoadScriptNext,
    Marker,
    Autocomplete,
} from '@react-google-maps/api';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { http } from '../../../../services/http';
import { Message } from 'primereact/message';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../utils/ToastProvider';

const Lead = () => {
    // State variables
    const navigate = useNavigate();
    const [leadsAvailable, setLeadsAvailable] = useState<boolean>(false);
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [key, setKey] = useState('');
    const [markerPosition, setMarkerPosition] = useState<{
        lat: number;
        lng: number;
    } | null>(null);
    const [autocomplete, setAutocomplete] =
        useState<google.maps.places.Autocomplete | null>(null);
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [postcode, setPostcode] = useState('');
    const [country, setCountry] = useState('');
    const [orientation, setOrientation] = useState('');
    const [inclination, setInclination] = useState('');
    const [PVPower, setPVPower] = useState('');
    const [consumption, setConsumption] = useState('');
    const [amountPV, setAmountPV] = useState('');
    const factorPVAmount = 0.5;
    const [isProfileComplete, setIsProfileComplete] = useState(true);
    const [Counter, setCounter] = useState(0);
    const { showToast } = useToast();
    // DropDown Options
    const OrientationOptions = [
        { direction: 'North' },
        { direction: 'East' },
        { direction: 'South' },
        { direction: 'West' },
        { direction: 'North-South' },
        { direction: 'East-West' },
        { direction: 'Flat Roof' },
    ];
    // Map default center
    const defaultCenter = {
        lat: 48.13,
        lng: 11.57,
    };
    // Type solar data
    type SolarPotential = {
        maxArrayPanelsCount: number;
        roofSegmentStats: { pitchDegrees: number; stats: { areaMeters2: number }; azimuthDegrees: number }[];
        solarPanelConfigs: { panelsCount: number; yearlyEnergyDcKwh: number }[];
    }


    // useEffect hook functions
    const fetchKey = async () => {
        const response = await http.get<string>('/solar/apiKey');
        setKey(response);
    };

    const checkProfile = async () => {
        const response = await http.get<boolean>('/pdf/checkProfile');
        setIsProfileComplete(response);
    };

    useEffect(() => {
        fetchKey();
        checkProfile();

    }, []);

    useEffect(() => {
        fetchLeadsAvailable();
    }, [Counter]);

    // Fetch solar building data
    const fetchBuildingData = async (lat: string, lng: string) => {
        const params = new URLSearchParams({
            latitude: lat,
            longitude: lng,
        });
        try {
            const response = await http.get<{ solarPotential: SolarPotential }>(
                `/solar/fetchBuilding?${params.toString()}`,
            );
            calculateAmountPV(response.solarPotential);
            calculateWeightedAverageInclination(response.solarPotential);
            calculatePVPower(response.solarPotential);
            calculateOrientation(response.solarPotential);
        } catch (e) {
            console.error('Failed to fetch building data');
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: `The system was not able to find photovoltaic data. Please fill in manually.`,
                life: 3000,
            });
        }
    };

    // Fetch leads availability
    const fetchLeadsAvailable = async () => {
        try {
            const total = await http.get<number>('/analytics/leads/total');
            const maximum = await http.get<number>('/analytics/leads/maximum');
            setLeadsAvailable(maximum > total);
        } catch (e) {
            console.error('failed');
        }
    };

    //Handle map click event
    const handleMapClick = async (e: google.maps.MapMouseEvent) => {
        setPVPower('');
        setAmountPV('');
        setInclination('');
        setOrientation('');
        if (e.latLng != null) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            setLatitude(lat.toString());
            setLongitude(lng.toString());
            setMarkerPosition({ lat, lng });
            // Getting address from Google Maps JavaScript API
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ location: { lat, lng } }, (results) => {
                if (results && results[0]) {
                    const place = results[0];
                    const street =
                        place.address_components.find((comp) =>
                            comp.types.includes('route'),
                        )?.long_name || '';
                    const streetNumber =
                        place.address_components.find((comp) =>
                            comp.types.includes('street_number'),
                        )?.long_name || '';
                    const fullStreet = streetNumber
                        ? `${street} ${streetNumber}`
                        : street;
                    setStreet(fullStreet);
                    setCity(
                        place.address_components.find((comp) =>
                            comp.types.includes('locality'),
                        )?.long_name || '',
                    );
                    setPostcode(
                        place.address_components.find((comp) =>
                            comp.types.includes('postal_code'),
                        )?.long_name || '',
                    );
                    setCountry(
                        place.address_components.find((comp) =>
                            comp.types.includes('country'),
                        )?.long_name || '',
                    );
                }
            });
            await fetchBuildingData(lat.toString(), lng.toString());
        }
    };

    // Handle search bar place
    const onPlaceChanged = async () => {
        setPVPower('');
        setAmountPV('');
        setInclination('');
        setOrientation('');
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (place.geometry) {
                // Check the LatLng of the place
                if (place.geometry.location) {
                    const lat = place.geometry.location.lat();
                    const lng = place.geometry.location.lng();
                    setLatitude(lat.toString());
                    setLongitude(lng.toString());
                    setMarkerPosition({ lat, lng });
                    await fetchBuildingData(lat.toString(), lng.toString());
                }
                // Check the address information of the place
                if (place.address_components) {
                    const street =
                        place.address_components.find((comp) =>
                            comp.types.includes('route'),
                        )?.long_name || '';
                    const streetNumber =
                        place.address_components.find((comp) =>
                            comp.types.includes('street_number'),
                        )?.long_name || '';
                    const fullStreet = streetNumber
                        ? `${street} ${streetNumber}`
                        : street;
                    setStreet(fullStreet);
                    setCity(
                        place.address_components.find((comp) =>
                            comp.types.includes('locality'),
                        )?.long_name || '',
                    );
                    setPostcode(
                        place.address_components.find((comp) =>
                            comp.types.includes('postal_code'),
                        )?.long_name || '',
                    );
                    setCountry(
                        place.address_components.find((comp) =>
                            comp.types.includes('country'),
                        )?.long_name || '',
                    );
                }
            }
        }
    };

    // Generate a pdf and view it a new tab
    const generatePDF = async () => {
        // Generate the PDF with the collected data
        const PVPowerValue = PVPower.slice(0, -4);
        const consumptionValue = consumption.slice(0, -4);
        const params = new URLSearchParams({
            latitude,
            longitude,
            street,
            city,
            postcode,
            country,
            PVPowerValue,
            consumptionValue,
            amountPV,
            inclination,
            orientation,
        });
        const response = await http.get<Blob>(
            `/pdf/generatePdf?${params.toString()}`,
        );
        // Create an anchor to view the pdf
        const url = window.URL.createObjectURL(
            new Blob([response], { type: 'application/pdf' }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        link.remove();

        setCounter(prev => prev + 1);
    };

    // Generate a pdf and downlaod it
    const downloadPDF = async () => {
        // Generate the PDF with the collected data
        const PVPowerValue = PVPower.slice(0, -4);
        const consumptionValue = consumption.slice(0, -4);
        const params = new URLSearchParams({
            latitude,
            longitude,
            street,
            city,
            postcode,
            country,
            PVPowerValue,
            consumptionValue,
            amountPV,
            inclination,
            orientation,
        });
        // Create an anchor to download the pdf
        const response = await http.get<Blob>(
            `/pdf/generatePdf?${params.toString()}`,
        );
        const url = window.URL.createObjectURL(new Blob([response], { type: 'application/pdf' }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'advertisement.pdf');
        document.body.appendChild(link);
        link.click();
        link.remove();

        setCounter(prev => prev + 1);
    };

    // Reduce amount of PV panels by a factor
    const calculateAmountPV = (solarData: SolarPotential) => {
        if (
            solarData &&
            solarData.maxArrayPanelsCount &&
            solarData.solarPanelConfigs
        ) {
            const maxPanels = solarData.maxArrayPanelsCount;
            const factoredPanels = Math.round(maxPanels * factorPVAmount);
            setAmountPV(factoredPanels.toString());
        } else {
            setAmountPV('');
        }
    };

    // Calculate the average inclination of the roof segments
    const calculateWeightedAverageInclination = (solarData: SolarPotential) => {
        if (solarData && solarData.roofSegmentStats) {
            const roofSegments = solarData.roofSegmentStats;
            let totalWeightedPitch = 0;
            let totalArea = 0;
            roofSegments.forEach((segment) => {
                const pitch = segment.pitchDegrees;
                const area = segment.stats.areaMeters2;
                totalWeightedPitch += pitch * area;
                totalArea += area;
            });
            setInclination(
                Math.round(totalWeightedPitch / totalArea).toString() + '°',
            );
        } else {
            setInclination('');
        }
    };

    // Calculate the annual PV power production with a factor
    const calculatePVPower = (solarData: SolarPotential) => {
        if (
            solarData &&
            solarData.maxArrayPanelsCount &&
            solarData.solarPanelConfigs
        ) {
            const panels = solarData.maxArrayPanelsCount;
            const panelConfig = solarData.solarPanelConfigs;

            panelConfig.forEach((segment) => {
                if (segment.panelsCount === panels) {
                    setPVPower(
                        Math.round(
                            segment.yearlyEnergyDcKwh * factorPVAmount,
                        ).toString() + ' kWh',
                    );
                    return;
                }
            });
        } else {
            setPVPower('');
        }
    };

    // Calculate the roof orientation based on the azimuth of the roof segments
    const calculateOrientation = (solarData: SolarPotential) => {
        // Calculating the relative area in each direction
        if (solarData && solarData.roofSegmentStats) {
            const roofSegments = solarData.roofSegmentStats;
            const areaDirection: { [key: string]: number } = {
                N: 0,
                S: 0,
                E: 0,
                W: 0,
            };
            let totalArea = 0;
            roofSegments.forEach((segment) => {
                let direction = '';
                const azimuth = segment.azimuthDegrees;
                if (
                    (azimuth >= 315 && azimuth <= 360) ||
                    (azimuth >= 0 && azimuth < 45)
                ) {
                    direction = 'N';
                } else if (azimuth >= 45 && azimuth < 135) {
                    direction = 'E';
                } else if (azimuth >= 135 && azimuth < 225) {
                    direction = 'S';
                } else if (azimuth >= 225 && azimuth < 315) {
                    direction = 'W';
                }
                const area = segment.stats.areaMeters2;
                areaDirection[direction] += area;
                totalArea += area;
            });
            Object.entries(areaDirection).forEach(([direction, area]) => {
                areaDirection[direction] = area / totalArea;
            });
            // Defining the orientation based on the relative area
            const possibleDirections = Object.entries(areaDirection).filter(
                ([, value]) => value > 0.4,
            ).sort((a, b) => b[1] - a[1]);
            if (possibleDirections.length !== 0) {
                if (possibleDirections.length >= 2) {
                    if (
                        (possibleDirections[0][0] === 'N' &&
                            possibleDirections[1][0] === 'S') ||
                        (possibleDirections[0][0] === 'S' &&
                            possibleDirections[1][0] === 'N')
                    ) {
                        setOrientation('North-South');
                        return;
                    }
                    if (
                        (possibleDirections[0][0] === 'E' &&
                            possibleDirections[1][0] === 'W') ||
                        (possibleDirections[0][0] === 'W' &&
                            possibleDirections[1][0] === 'E')
                    ) {
                        setOrientation('East-West');
                        return;
                    }
                }

                if (possibleDirections[0][0] === 'N') {
                    setOrientation('North');
                } else if (possibleDirections[0][0] === 'E') {
                    setOrientation('East');
                } else if (possibleDirections[0][0] === 'S') {
                    setOrientation('South');
                } else if (possibleDirections[0][0] === 'W') {
                    setOrientation('West');
                }
                return;
            }
        }
    };

    return (
        <>
            <div className='flex flex-col gap-y-4 p-2'>
                <Dialog
                    className='min-w-[400px] text-center'
                    header='Complete Your Profile'
                    closable={false}
                    draggable={false}
                    visible={!isProfileComplete}
                    onHide={() => {
                        if (isProfileComplete) return;
                        setIsProfileComplete(false);
                    }}
                >
                    <p className='mb-4'>
                        You must complete your profile card <br /> before
                        accessing this page.
                    </p>
                    <Button
                        label='Go to Profile'
                        onClick={() => (navigate('/app/profile'))}
                    />
                </Dialog>
                <div className={`${!isProfileComplete ? 'blur-sm' : ''}`}>
                    <>
                        <p className='text-3xl font-bold'>Lead Generator</p>
                        <p className='text-sm'>Generate PDFs for potential leads</p>
                    </>
                    <div className='grid grid-cols-2 gap-4'>
                        <div className='overflow-hidden rounded-lg'>
                            {key ? (
                                <LoadScriptNext
                                    googleMapsApiKey={key}
                                    libraries={['places']}
                                >
                                    <div className='relative h-full w-full'>
                                        <div className='absolute top-2 left-2 z-10'>
                                            <Autocomplete
                                                onLoad={(
                                                    autocompleteInstance,
                                                ) =>
                                                    setAutocomplete(
                                                        autocompleteInstance,
                                                    )
                                                }
                                                onPlaceChanged={onPlaceChanged}
                                            >
                                                <InputText
                                                    placeholder='Search for an address'
                                                    tooltip='Search an address and select it'
                                                    tooltipOptions={{
                                                        position: 'left',
                                                    }}
                                                />
                                            </Autocomplete>
                                        </div>
                                        <GoogleMap
                                            mapContainerClassName='w-full h-full'
                                            center={
                                                markerPosition || defaultCenter
                                            }
                                            zoom={11}
                                            onClick={handleMapClick}
                                            options={{
                                                mapTypeId: 'hybrid',
                                                disableDefaultUI: true,
                                                tilt: 0,
                                            }}
                                        >
                                            {markerPosition && (
                                                <Marker
                                                    position={markerPosition}
                                                />
                                            )}
                                        </GoogleMap>
                                    </div>
                                </LoadScriptNext>
                            ) : (
                                <>
                                    <p>Loading...</p>
                                </>
                            )}
                        </div>
                        <div>
                            <Card title='Data:' className='border-rounded'>
                                <div className='grid grid-cols-2 gap-x-4 gap-y-1'>
                                    <p>Latitude:</p>
                                    <p>Longitude:</p>
                                    <InputText
                                        readOnly
                                        value={latitude}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <InputText
                                        readOnly
                                        value={longitude}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <p>Street:</p>
                                    <InputText
                                        className='p-inputtext-sm col-span-2'
                                        readOnly
                                        value={street}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <p>City:</p>
                                    <p>Postcode:</p>
                                    <InputText
                                        readOnly
                                        value={city}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <InputText
                                        readOnly
                                        value={postcode}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <p>Country:</p>
                                    <p>Annual Energy consumption:</p>
                                    <InputText
                                        readOnly
                                        value={country}
                                        tooltip='This value auto-fills when you pick a property on the map or search its address'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <InputText
                                        value={consumption}
                                        onChange={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            setConsumption(value);
                                        }}
                                        onBlur={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            if (value === '') {
                                                setConsumption('');
                                                return;
                                            }
                                            setConsumption(value + ' kWh');
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const value = (
                                                    e.target as HTMLInputElement
                                                ).value.replace(/[^0-9]/g, '');
                                                if (value === '') {
                                                    setConsumption('');
                                                    return;
                                                }
                                                setConsumption(value + ' kWh');
                                            }
                                        }}
                                        tooltip='This value needs to be estimated by you'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <p>Amount of PV segments:</p>
                                    <p>Annual PV power:</p>
                                    <InputText
                                        value={amountPV}
                                        keyfilter='pint'
                                        onChange={(e) => {
                                            setAmountPV(e.target.value);
                                        }}
                                        onBlur={(e) => {
                                            setAmountPV(e.target.value);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                setAmountPV(
                                                    (
                                                        e.target as HTMLInputElement
                                                    ).value,
                                                );
                                            }
                                        }}
                                        tooltip='The system tries to find an estimate, but you can change it manually'
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                    <InputText
                                        value={PVPower}
                                        onChange={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            setPVPower(value);
                                        }}
                                        onBlur={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            if (value === '') {
                                                setPVPower('');
                                                return;
                                            }
                                            setPVPower(value + ' kWh');
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const value = (
                                                    e.target as HTMLInputElement
                                                ).value.replace(/[^0-9]/g, '');
                                                if (value === '') {
                                                    setPVPower('');
                                                    return;
                                                }
                                                setPVPower(value + ' kWh');
                                            }
                                        }}
                                        tooltip='The system tries to find an estimate, but you can change it manually'
                                        tooltipOptions={{ position: 'left' }}
                                    />

                                    <p>Inclination:</p>
                                    <p>Roof Orientation:</p>
                                    <InputText
                                        value={inclination}
                                        onChange={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            setInclination(value);
                                        }}
                                        onBlur={(e) => {
                                            const value =
                                                e.target.value.replace(
                                                    /[^0-9]/g,
                                                    '',
                                                );
                                            if (value === '') {
                                                setInclination('');
                                                return;
                                            }
                                            setInclination(value + '°');
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                const value = (
                                                    e.target as HTMLInputElement
                                                ).value.replace(/[^0-9]/g, '');
                                                if (value === '') {
                                                    setInclination('');
                                                    return;
                                                }
                                                setInclination(value + '°');
                                            }
                                        }}
                                        tooltip='The system tries to find an estimate, but you can change it manually'
                                        tooltipOptions={{ position: 'left' }}
                                    />

                                    {orientation === '' ? (
                                        <Dropdown
                                            value={orientation}
                                            onChange={(e) =>
                                                setOrientation(
                                                    e.value.direction,
                                                )
                                            }
                                            options={OrientationOptions}
                                            optionLabel='direction'
                                            tooltip='The system tries to find an estimate, but you can add it manually'
                                            tooltipOptions={{
                                                position: 'left',
                                            }}
                                        />
                                    ) : (
                                        <InputText
                                            value={orientation}
                                            tooltip='The system estimated a roof orientation'
                                            tooltipOptions={{
                                                position: 'left',
                                            }}
                                        />
                                    )}
                                </div>
                            </Card>
                            <div className='my-4'></div>
                            <Card
                                title='Advertisement PDF:'
                                className='border-rounded'
                            >
                                {leadsAvailable && (
                                    <>
                                        {!latitude ||
                                            !longitude ||
                                            !street ||
                                            !city ||
                                            !postcode ||
                                            !PVPower ||
                                            !orientation ||
                                            !inclination ||
                                            !consumption ||
                                            !amountPV ? (
                                            <div className='grid grid-cols-2 gap-x-8 gap-y-1'>
                                                <Button
                                                    label='View PDF'
                                                    disabled
                                                />
                                                <Button
                                                    label='Download PDF'
                                                    disabled
                                                />
                                            </div>
                                        ) : (
                                            <div className='grid grid-cols-2 gap-x-8 gap-y-1'>
                                                <Button
                                                    label='View PDF'
                                                    onClick={generatePDF}
                                                />
                                                <Button
                                                    label='Download PDF'
                                                    onClick={downloadPDF}
                                                />
                                            </div>
                                        )}
                                    </>
                                )}
                                {!leadsAvailable && (
                                    <div className='flex items-center justify-center'>
                                        <Message
                                            text='Sorry, you have used up all your leads.'
                                            severity='info'
                                        ></Message>
                                    </div>
                                )}
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Lead;
