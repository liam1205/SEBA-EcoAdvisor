import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import CustomerAnalytics from './customer-analytics';
import MessageAnalytics from './message-analytics';
import LeadAnalytics from './lead-analytics';
import { useEffect, useState } from 'react';
import { useSpinner } from '../../../utils/SpinnerProvider';

const headerMap = {
    customers: { name: 'Customers', navigate: 'customer' },
    messages: { name: 'Messages', navigate: 'messages' },
    leads: { name: 'Leads', navigate: 'lead' },
};

const Dashboard = () => {
    const { showSpinner, hideSpinner } = useSpinner();

    const activeIndex = [0, 1, 2, 3, 4];
    const navigate = useNavigate();
    const header = (tab: 'customers' | 'messages' | 'leads') => {
        return (
            <div className='flex items-center justify-between'>
                <p className='text-lg font-semibold'>{headerMap[tab].name}</p>
                <Button
                    icon='pi pi-eye'
                    text
                    label='View'
                    onClick={() => navigate('/app/' + headerMap[tab].navigate)}
                ></Button>
            </div>
        );
    };

    const [loaded, setLoaded] = useState<{
        customer: boolean;
        message: boolean;
        lead: boolean;
    }>({ customer: false, message: false, lead: false });

    useEffect(() => {
        showSpinner();
    }, []);

    useEffect(() => {
        if (loaded.customer && loaded.message && loaded.lead) {
            hideSpinner();
        }
    }, [loaded]);

    return (
        <div className='flex h-full w-full p-2'>
            <div className='flex w-full flex-col gap-y-4'>
                <div className='flex w-full flex-col'>
                    <div className='w-full'>
                        <p className='text-3xl font-bold'>Dashboard</p>
                        <p className='text-sm'>
                            Most important information in one place
                        </p>
                    </div>
                </div>
                <Accordion
                    className='flex h-full w-full flex-col gap-y-4'
                    multiple
                    activeIndex={activeIndex}
                >
                    <AccordionTab header={header('customers')}>
                        <CustomerAnalytics
                            loaded={(failed) => {
                                if (failed) {
                                    hideSpinner();
                                    return;
                                }
                                setLoaded((prev) => ({
                                    ...prev,
                                    customer: true,
                                }));
                            }}
                        ></CustomerAnalytics>
                    </AccordionTab>
                    <AccordionTab header={header('messages')}>
                        <MessageAnalytics
                            loaded={(failed) => {
                                if (failed) {
                                    hideSpinner();
                                    return;
                                }
                                setLoaded((prev) => ({
                                    ...prev,
                                    message: true,
                                }));
                            }}
                        ></MessageAnalytics>
                    </AccordionTab>
                    <AccordionTab header={header('leads')}>
                        <LeadAnalytics
                            loaded={(failed) => {
                                if (failed) {
                                    hideSpinner();
                                    return;
                                }
                                setLoaded((prev) => ({
                                    ...prev,
                                    lead: true,
                                }));
                            }}
                        ></LeadAnalytics>
                    </AccordionTab>
                </Accordion>
            </div>
        </div>
    );
};

export default Dashboard;
