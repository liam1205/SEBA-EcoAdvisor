import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable, type DataTableRowClickEvent } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import type { HouseOwner } from '../../../../types/HouseOwner';
import { useNavigate } from 'react-router-dom';
import { Status } from '../../../../assets/status/status';
import { http } from '../../../../../services/http';
import { useAuth } from '../../../../utils/AuthProvider';
import { useSpinner } from '../../../../utils/SpinnerProvider';
import { ProgressBar } from 'primereact/progressbar';
import { Tooltip } from 'primereact/tooltip';

type CustomerTableProps = {
    totalMaximum: { total: number; maximum: number };
};

const CustomerTable = ({ totalMaximum }: CustomerTableProps) => {
    const { user, isUserLoadingFromStorage } = useAuth();
    const id = user?.id;

    const { showSpinner, hideSpinner } = useSpinner();

    const progress = (totalMaximum.total / totalMaximum.maximum) * 100;

    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const [houseOwners, setHouseOwners] = useState<HouseOwner[]>([]);

    const fetchHouseOwners = async () => {
        if (!isUserLoadingFromStorage) {
            try {
                showSpinner();
                const data = await http.get<HouseOwner[]>(
                    '/houseowners?idEnergyConsultant=' + id,
                );
                setHouseOwners(data);
                hideSpinner();
            } catch (e) {
                console.error(e);
                hideSpinner();
            }
        }
    };

    useEffect(() => {
        fetchHouseOwners();
    }, [isUserLoadingFromStorage]);

    const statusBodyTemplate = (rowData: any) => {
        return rowData.status === 'active' ? (
            <Status color='green' name='active'></Status>
        ) : (
            <Status color='gray' name='inactive'></Status>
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
                    onClick={() => fetchHouseOwners()}
                ></Button>
            </div>
        </>
    );

    const open = (houseOwner: HouseOwner) => {
        navigate(`/app/customer/details?id=${houseOwner._id}`);
    };

    const progressTemplate = () => {
        return (
            <>
                <Tooltip
                    target='.knob'
                    content={`${
                        totalMaximum.total > totalMaximum.maximum
                            ? totalMaximum.maximum
                            : totalMaximum.total
                    } of ${totalMaximum.maximum < 9999 ? totalMaximum.maximum : '∞'}`}
                />
                <div className='knob text-transparent hover:cursor-pointer'>
                    hello
                </div>
            </>
        );
    };

    const footer = () => {
        return (
            <div className='p-4'>
                {' '}
                {/* Added rounded-md for consistency */}
                <div className='flex items-center justify-between'>
                    <span>
                        Managing{' '}
                        <b>
                            {totalMaximum.total <= totalMaximum.maximum
                                ? totalMaximum.total
                                : totalMaximum.maximum}
                        </b>{' '}
                        of{' '}
                        <b>
                            {totalMaximum.maximum < 9999
                                ? totalMaximum.maximum
                                : '∞'}
                        </b>{' '}
                        house owners allowed by your plan.
                    </span>
                    <Button
                        text
                        icon='pi pi-arrow-up'
                        label='Upgrade Plan'
                        onClick={() => navigate('/app/profile')}
                    ></Button>
                </div>
                <ProgressBar
                    value={progress > 100 ? 100 : progress}
                    displayValueTemplate={progressTemplate}
                ></ProgressBar>
                <div className='mt-2 text-sm'>
                    <span>
                        * You can see and access the last{' '}
                        <b>
                            {totalMaximum.maximum < 9999
                                ? totalMaximum.maximum
                                : '∞'}
                        </b>{' '}
                        house owners you added.
                    </span>
                </div>
            </div>
        );
    };

    return (
        <div className='flex flex-col gap-y-2'>
            <Card className='border-rounded'>
                <DataTable
                    value={houseOwners.filter((el) =>
                        (el.firstname + ' ' + el.lastname).startsWith(
                            searchTerm,
                        ),
                    )}
                    paginator
                    rows={10}
                    header={header}
                    tableStyle={{ minWidth: '50rem' }}
                    onRowClick={(e: DataTableRowClickEvent) =>
                        open(e.data as HouseOwner)
                    }
                    rowClassName={() =>
                        'hover:text-primary hover:cursor-pointer'
                    }
                >
                    <Column
                        header='First Name'
                        field='firstname'
                        sortable
                        filter
                        filterField='firstname'
                    />
                    <Column
                        header='Surname'
                        field='lastname'
                        sortable
                        filter
                        filterField='lastname'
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
                    <Column
                        header='City'
                        field='address.city'
                        sortable
                        filter
                    />
                    <Column
                        field='email'
                        header='E-Mail'
                        sortable
                        filter
                    ></Column>
                    <Column
                        field='phone'
                        header='Phone'
                        sortable
                        filter
                    ></Column>
                    <Column
                        field='status'
                        header='Status'
                        sortable
                        filter
                        body={statusBodyTemplate}
                    ></Column>
                </DataTable>
                {footer()}
            </Card>
        </div>
    );
};

export default CustomerTable;
