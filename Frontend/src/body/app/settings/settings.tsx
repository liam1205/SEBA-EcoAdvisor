import { TabPanel, TabView } from 'primereact/tabview';
import './settings.scss';
import { Profile } from './profile/profile';
import Payment from './payment/payment';
import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';

const Settings = () => {
    const [searchParams] = useSearchParams();
    const value = searchParams.get('successful');

    const [activeTab, setActiveTab] = useState(value === 'true' ? 1 : 0);
    return (
        <div className='card border-lightgray rounded-md'>
            <TabView
                activeIndex={activeTab}
                onTabChange={(e) => setActiveTab(e.index)}
            >
                <TabPanel header='Profile'>
                    <Profile></Profile>
                </TabPanel>
                <TabPanel header='Payment'>
                    <Payment></Payment>
                </TabPanel>
            </TabView>
        </div>
    );
};

export default Settings;
