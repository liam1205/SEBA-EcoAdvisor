import { Chart } from 'primereact/chart';
import { useEffect, useState } from 'react';
import { http } from '../../../../services/http';
import { Message } from 'primereact/message';

type CustomerAnalyticsProps = {
    loaded: (failed?: boolean) => void;
};

const CustomerAnalytics = ({ loaded }: CustomerAnalyticsProps) => {
    const [done, setDone] = useState<{
        activeInactive: boolean;
        totalMaximum: boolean;
        lastMonth: boolean;
    }>({ activeInactive: false, totalMaximum: false, lastMonth: false });

    const documentStyle = getComputedStyle(document.documentElement);
    const [activeInactive, setActiveInactive] = useState({
        labels: ['Active Customers', 'Inactive Customers'],
        datasets: [
            {
                data: [4, 5],
                backgroundColor: [
                    documentStyle.getPropertyValue('--green-100'),
                    documentStyle.getPropertyValue('--red-100'),
                ],
                hoverBackgroundColor: [
                    documentStyle.getPropertyValue('--green-200'),
                    documentStyle.getPropertyValue('--red-200'),
                ],
                borderColor: [
                    documentStyle.getPropertyValue('--green-500'),
                    documentStyle.getPropertyValue('--red-500'),
                ],
                borderWidth: 0.5,
            },
        ],
    });
    const [totalMaximum, setTotalMaximum] = useState({
        labels: ['Total customers', 'Available customer spots'],

        datasets: [
            {
                data: [9, 1],
                backgroundColor: [
                    documentStyle.getPropertyValue('--green-100'),
                    documentStyle.getPropertyValue('--blue-100'),
                ],
                hoverBackgroundColor: [
                    documentStyle.getPropertyValue('--green-200'),
                    documentStyle.getPropertyValue('--blue-200'),
                ],
                borderColor: [
                    documentStyle.getPropertyValue('--green-500'),
                    documentStyle.getPropertyValue('--blue-500'),
                ],
                borderWidth: 0.5,
            },
        ],
    });
    const [lastMonth, setLastMonth] = useState({
        labels: [new Date(), new Date()].map((date, index) => {
            return date.toLocaleDateString();
        }),
        datasets: [
            {
                label: `Customers created in ${new Date().toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} `,
                data: [2, 7, 10, 14, 19, 25],
                backgroundColor: [documentStyle.getPropertyValue('--blue-100')],
                hoverBackgroundColor: [
                    documentStyle.getPropertyValue('--blue-200'),
                ],
                borderColor: [documentStyle.getPropertyValue('--blue-500')],
                borderWidth: 0.5,
            },
        ],
    });
    const fetchLastMonth = async () => {
        try {
            const leads = await http.get<{ date: Date; amount: number }[]>(
                '/analytics/houseowners/month',
            );
            const labels = leads.map((el) =>
                new Date(el.date).toLocaleDateString(),
            );
            const data = leads.map((el) => el.amount);
            setLastMonth((prev) => ({
                ...prev,
                labels: labels,
                datasets: [{ ...prev.datasets[0], data: data }],
            }));
            setDone((prev) => ({ ...prev, lastMonth: true }));
        } catch (e) {
            loaded(true);
            console.error(e);
        }
    };
    const fetchActiveInactive = async () => {
        try {
            const active = await http.get<number>(
                '/analytics/houseowners/active',
            );
            const inactive = await http.get<number>(
                '/analytics/houseowners/inactive',
            );
            setActiveInactive((prev) => ({
                ...prev,
                datasets: [
                    {
                        ...prev.datasets[0],
                        data: [active, inactive],
                    },
                ],
            }));
            setDone((prev) => ({ ...prev, activeInactive: true }));
        } catch (e) {
            loaded(true);
            console.error(e);
        }
    };
    const fetchTotalMaximum = async () => {
        try {
            const total = await http.get<number>(
                '/analytics/houseowners/total',
            );

            const maximum = await http.get<number | 'Infinity'>(
                '/analytics/houseowners/maximum',
            );
            setTotalMaximum((prev) => ({
                ...prev,
                datasets: [
                    {
                        ...prev.datasets[0],
                        data: [
                            total,
                            maximum === 'Infinity' ? 9999 : maximum - total,
                        ],
                    },
                ],
            }));
            setDone((prev) => ({ ...prev, totalMaximum: true }));
        } catch (e) {
            loaded(true);
            console.error('failed');
        }
    };
    useEffect(() => {
        fetchLastMonth();
        fetchActiveInactive();
        fetchTotalMaximum();
    }, []);
    useEffect(() => {
        if (done.activeInactive && done.totalMaximum && done.lastMonth) {
            loaded();
        }
    }, [done]);
    return (
        <div className='flex h-full w-full items-center gap-x-10'>
            <div className='flex h-full w-2/4 justify-center'>
                {lastMonth.datasets?.[0]?.data?.length === 0 && (
                    <Message
                        text='This becomes available once you have added your first customer.'
                        severity='info'
                    ></Message>
                )}
                {lastMonth.datasets?.[0]?.data?.length !== 0 && (
                    <Chart className='w-full' type='bar' data={lastMonth} />
                )}
            </div>
            <div className='flex w-1/4 justify-center'>
                {activeInactive.datasets?.[0]?.data?.[0] === 0 &&
                    activeInactive.datasets?.[0]?.data?.[1] === 0 && (
                        <Message
                            text='This becomes available once you have added your first customer.'
                            severity='info'
                        ></Message>
                    )}
                {(activeInactive.datasets?.[0]?.data?.[0] !== 0 ||
                    activeInactive.datasets?.[0]?.data?.[1] !== 0) && (
                    <Chart
                        className='w-full'
                        type='doughnut'
                        data={activeInactive}
                    />
                )}
            </div>
            <div className='w-1/4'>
                {totalMaximum.datasets?.[0]?.data?.[0] === 0 && (
                    <Message
                        text='This becomes available once you have added your first customer.'
                        severity='info'
                    ></Message>
                )}
                {totalMaximum.datasets?.[0]?.data?.[0] !== 0 && (
                    <Chart
                        className='w-full'
                        type='doughnut'
                        data={totalMaximum}
                    />
                )}
            </div>
        </div>
    );
};

export default CustomerAnalytics;
