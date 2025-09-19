import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import type { Property } from '../../../../types/Property';
import { http } from '../../../../../services/http';
import { Column } from 'primereact/column';
import type { HouseOwner } from '../../../../types/HouseOwner';
import { useSpinner } from '../../../../utils/SpinnerProvider';
import { useNavigate } from 'react-router-dom';

const PropertyTable = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const { showSpinner, hideSpinner } = useSpinner();
    const navigate = useNavigate();

    const fetchProperties = async () => {
        try {
            showSpinner();
            let properties = await http.get<Property[]>('/properties');
            properties = await Promise.all(
                properties.map(async (el) => {
                    // This is where all manipulations of the property objects happens
                    const houseowner = await http.get<HouseOwner>(
                        `/houseowners/${el.houseOwner}`,
                    );

                    return {
                        ...el,
                        addressString: `${el.address?.street ? el.address?.street + ', ' : ''} ${el.address?.postCode ?? ''} ${el.address?.city ?? ''}`,
                        houseOwner:
                            houseowner.firstname + ' ' + houseowner.lastname,
                        houseOwnerId: houseowner._id,
                    };
                }),
            );
            setProperties(properties);
            hideSpinner();
        } catch (error) {
            hideSpinner();
            console.error(error);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);
    const [searchTerm, setSearchTerm] = useState('');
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
                    onClick={() => fetchProperties()}
                ></Button>
            </div>
        </>
    );
    return (
        <div className='flex flex-col gap-y-2'>
            <Card className='border-rounded'>
                <DataTable
                    value={properties.filter((el) =>
                        el.name.startsWith(searchTerm),
                    )}
                    paginator
                    rows={10}
                    header={header}
                    tableStyle={{ minWidth: '50rem' }}
                    onRowClick={(e: DataTableRowClickEvent) => {
                        const property = e.data as Property;
                        navigate(`/app/property/${property._id}`);
                    }}
                    rowClassName={() =>
                        'hover:text-primary hover:cursor-pointer'
                    }
                >
                    <Column
                        header='Name'
                        field='name'
                        sortable
                        filter
                        filterField='name'
                    />
                    <Column
                        header='Address'
                        field='addressString'
                        sortable
                        filter
                    />
                    <Column
                        header='House Owner'
                        field='houseOwner'
                        sortable
                        filter
                        filterField='houseOwner'
                    />
                </DataTable>
            </Card>
        </div>
    );
};

export default PropertyTable;
