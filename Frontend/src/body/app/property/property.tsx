import { Button } from 'primereact/button';
import { useState } from 'react';
import PropertyTable from './table/property-table';
import CreatePropertyPopUp from './create-property-popup';
import { Dialog } from 'primereact/dialog';

const Property = () => {
    const [tableKey, setTableKey] = useState(0);
    const [createPropertyModalVisible, setCreatePropertyModalVisible] =
        useState(false);
    const reinitalizeTable = () => {
        setTableKey((prevKey) => prevKey + 1);
    };
    return (
        <div className='flex flex-col gap-y-4 p-2'>
            <div>
                <p className='text-3xl font-bold'>Property Management</p>
                <p className='text-sm'>Manage properties</p>
            </div>
            <div className='flex justify-end'>
                <Button
                    className='h-10'
                    label='Add Property'
                    icon='pi pi-plus'
                    onClick={() => setCreatePropertyModalVisible(true)}
                />
            </div>
            <div>
                <PropertyTable key={tableKey}></PropertyTable>
            </div>
            <Dialog
                header='Create Property'
                visible={createPropertyModalVisible}
                style={{ width: '50vw' }}
                onHide={() => {
                    setCreatePropertyModalVisible(false);
                }}
            >
                <CreatePropertyPopUp
                    onSubmit={() => {
                        setCreatePropertyModalVisible(false);
                        reinitalizeTable();
                    }}
                ></CreatePropertyPopUp>
            </Dialog>
        </div>
    );
};

export default Property;
