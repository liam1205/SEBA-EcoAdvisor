import CustomerTable from './table/customer-table';
import { Button } from 'primereact/button';
import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { CreateHouseOwnerPopUp } from './create-house-owner-pop-up';
import { http } from '../../../../services/http';
import { useAuth } from '../../../utils/AuthProvider';

const Customer = () => {
    const { isUserLoadingFromStorage } = useAuth();

    const [totalMaximum, setTotalMaximum] = useState<{
        total: number;
        maximum: number;
    }>({ total: 1, maximum: 10 });

    const [createHouseOwnerModalVisible, setCreateHouseOwnerModalVisible] =
        useState(false);

    const fetchTotalMaximum = async () => {
        try {
            const total = await http.get<number>(
                '/analytics/houseowners/total',
            );

            const maximum = await http.get<number>(
                '/analytics/houseowners/maximum',
            );
            setTotalMaximum({
                total: total,
                maximum: maximum,
            });
        } catch (e) {
            console.error('failed');
        }
    };

    useEffect(() => {
        fetchTotalMaximum();
    }, [isUserLoadingFromStorage]);

    const [tableKey, setTableKey] = useState(0);
    const reinitalizeTable = () => {
        fetchTotalMaximum();
        setTableKey((prevKey) => prevKey + 1);
    };

    return (
        <div className='flex flex-col gap-y-4 p-2'>
            <div>
                <p className='text-3xl font-bold'>Customer Management</p>
                <p className='text-sm'>
                    Manage customer relationships and project progress
                </p>
            </div>
            <div className='flex justify-end'>
                <Button
                    className='h-10'
                    label='Add House Owner'
                    icon='pi pi-plus'
                    onClick={() => setCreateHouseOwnerModalVisible(true)}
                    disabled={totalMaximum.total >= totalMaximum.maximum}
                />
            </div>
            <div>
                <CustomerTable
                    key={tableKey}
                    totalMaximum={totalMaximum}
                ></CustomerTable>
            </div>
            <Dialog
                header='Create House Owner'
                visible={createHouseOwnerModalVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    setCreateHouseOwnerModalVisible(false);
                }}
            >
                <CreateHouseOwnerPopUp
                    onSubmit={() => {
                        setCreateHouseOwnerModalVisible(false);
                        reinitalizeTable();
                    }}
                ></CreateHouseOwnerPopUp>
            </Dialog>
        </div>
    );
};

export default Customer;
