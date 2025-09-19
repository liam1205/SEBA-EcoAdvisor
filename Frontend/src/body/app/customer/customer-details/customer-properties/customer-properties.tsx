import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import CreatePropertyPopUp from './create-property-popup';
import { useNavigate } from 'react-router-dom';
import { http } from '../../../../../../services/http';
import type { Property } from '../../../../../types/Property';
import { useSpinner } from '../../../../../utils/SpinnerProvider';

type CustomerPropertiesProps = {
    id: string;
};

const CustomerProperties = ({ id }: CustomerPropertiesProps) => {
    const navigate = useNavigate();

    const [addPropertyVisible, setAddPropertyVisible] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const [properties, setProperties] = useState<Property[]>([]);

    const { showSpinner, hideSpinner } = useSpinner();

    const fetchProperties = async () => {
        try {
            showSpinner();
            const propertiesFetched = await http.get<Property[]>(
                `/properties?idHouseOwner=${id}`,
            );
            setProperties(propertiesFetched);
            hideSpinner();
        } catch (error) {
            console.error(error);
            hideSpinner();
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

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
                    onClick={fetchProperties}
                ></Button>
            </div>
        </>
    );

    const open = (property: Property) => {
        navigate(`/app/property/${property._id}`);
    };

    return (
        <div>
            <Dialog
                header='Add Properties'
                visible={addPropertyVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    if (!addPropertyVisible) return;
                    setAddPropertyVisible(false);
                }}
            >
                <CreatePropertyPopUp
                    id={id}
                    onSubmit={() => {
                        setAddPropertyVisible(false);
                        fetchProperties();
                    }}
                ></CreatePropertyPopUp>
            </Dialog>
            <div className='flex justify-between pb-4'>
                <Button
                    className='h-10'
                    outlined
                    icon='pi pi-arrow-left'
                    onClick={() => navigate('/app/customer')}
                ></Button>
                <Button
                    className='h-10'
                    icon='pi pi-plus'
                    label='Add Property'
                    onClick={() => setAddPropertyVisible(true)}
                ></Button>
            </div>
            <DataTable
                value={properties!.filter((el) =>
                    el.name.startsWith(searchTerm),
                )}
                paginator
                rows={10}
                header={header}
                tableStyle={{ minWidth: '50rem' }}
                onRowClick={(e: DataTableRowClickEvent) =>
                    open(e.data as Property)
                }
                rowClassName={() => 'hover:text-primary hover:cursor-pointer'}
            >
                <Column field='name' header='Name' sortable filter></Column>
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
            </DataTable>
        </div>
    );
};

export default CustomerProperties;
