import { useEffect, useState } from 'react';
import type { Property } from '../../../types/Property';
import { http } from '../../../../services/http';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';

const PropertiesPanel = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [properties, setProperties] = useState<Property[]>([]);
    const navigate = useNavigate();

    const fetchProjects = () => {
        http.get<Property[]>('/houseowner-portal/me/properties')
            .then((propertyData) => {
                setProperties(propertyData);
            })
            .catch((e) => {
                console.error(e);
            });
    };

    useEffect(() => {
        fetchProjects();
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
                    onClick={fetchProjects}
                ></Button>
            </div>
        </>
    );

    return (
        <div className='flex flex-col gap-y-4 p-2'>
            <div className='mb-4'>
                <p className='text-3xl font-bold'>Your Properties</p>
                <p className='text-sm'>
                    See all of your properties in one place
                </p>
            </div>
            <Card className='border-rounded'>
                <div>
                    <DataTable
                        value={properties.filter((el) =>
                            el.name.includes(searchTerm),
                        )}
                        paginator
                        rows={10}
                        header={header}
                        tableStyle={{ minWidth: '50rem' }}
                        onRowClick={(e: DataTableRowClickEvent) => {
                            const property = e.data as Property;
                            navigate(
                                `/houseowner-portal/property/${property._id}`,
                            );
                        }}
                        rowClassName={() =>
                            'hover:text-primary hover:cursor-pointer'
                        }
                        emptyMessage='You currently have no properties.'
                    >
                        <Column
                            field='name'
                            header='Name'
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
                            header='Postcode'
                            field='address.postCode'
                            sortable
                            filter
                        />
                        <Column
                            header='City'
                            field='address.city'
                            sortable
                            filter
                        />
                        <Column
                            header='Extra Info'
                            field='address.extraInfo'
                            sortable
                            filter
                        />
                    </DataTable>
                </div>
            </Card>
        </div>
    );
};

export default PropertiesPanel;
