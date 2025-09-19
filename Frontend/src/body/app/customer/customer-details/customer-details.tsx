import './customer-details.scss';

import { TabPanel, TabView } from 'primereact/tabview';
import { useSearchParams } from 'react-router-dom';
import CustomerInformation from './customer-information/customer-information';
import CustomerProjects from './customer-projects/customer-projects';
import CustomerDocuments from './customer-documents/customer-documents';
import CustomerProperties from './customer-properties/customer-properties';
import { useEffect, useState } from 'react';
import { http } from '../../../../../services/http';
import type { HouseOwner } from '../../../../types/HouseOwner';
import { useSpinner } from '../../../../utils/SpinnerProvider';

const CustomerDetails = () => {
    const [searchParams] = useSearchParams();
    const id = searchParams.get('id');
    const tab = searchParams.get('tab');

    const { showSpinner, hideSpinner } = useSpinner();
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const indexMap: { [key: string]: number } = {
            information: 0,
            properties: 1,
            projects: 2,
            documents: 3,
        };
        setActiveIndex(indexMap[tab ?? 'information']);
    }, [tab]);

    const [name, setName] = useState('');
    const fetchHouseOwner = async () => {
        try {
            showSpinner();
            const houseOwner = await http.get<HouseOwner>(`/houseowners/${id}`);
            setName(`${houseOwner.firstname} ${houseOwner.lastname}`);
            hideSpinner();
        } catch (error) {
            console.error('Error fetching house owner:', error);
            hideSpinner();
        }
    };

    useEffect(() => {
        fetchHouseOwner();
    }, [id]);

        // Define your tab keys
    const tabKeys = ["information", "properties", "projects", "documents"];

    const [activeTab, setActiveTab] = useState(() => {
        const hash = window.location.hash.replace("#", "");
        return tabKeys.includes(hash) ? hash : "information";
    });

    // Update tab when hash changes (e.g., browser navigation)
    useEffect(() => {
        const onHashChange = () => {
            const hash = window.location.hash.replace("#", "");
            if (tabKeys.includes(hash)) {
                setActiveTab(hash);
            }
        };
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    // Update hash in URL when tab changes
    const handleTabChange = (newTab: string) => {
        setActiveTab(newTab);
        window.location.hash = newTab === "information" ? "" : `#${newTab}`;
    };

    return (
        <div className='flex h-full flex-col gap-y-4'>
            <div className='flex items-center justify-between pt-2 pl-2'>
                <span className='text-3xl font-bold'>
                    {name ? `${name}` : <span>&nbsp;</span>}
                    <p className='text-sm'>See customer details</p>
                </span>
            </div>
            <div className='card border-lightgray rounded-md'>
                <TabView activeIndex={tabKeys.indexOf(activeTab)} onTabChange={(e) => handleTabChange(tabKeys[e.index])}>
                    <TabPanel header='Information'>
                        <CustomerInformation id={id!}></CustomerInformation>
                    </TabPanel>
                    <TabPanel header='Properties'>
                        <CustomerProperties id={id!}></CustomerProperties>
                    </TabPanel>
                    <TabPanel header='Projects'>
                        <CustomerProjects houseOwnerId={id!}></CustomerProjects>
                    </TabPanel>
                    <TabPanel header='Documents'>
                        <CustomerDocuments id={id!}></CustomerDocuments>
                    </TabPanel>
                </TabView>
            </div>
        </div>
    );
};

export default CustomerDetails;
