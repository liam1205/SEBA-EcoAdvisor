import { Chart } from 'primereact/chart';
import { useEffect, useState } from 'react';
import { http } from '../../../../services/http';

type LeadAnalyticsProps = {
    loaded: (failed?: boolean) => void;
};

const LeadAnalytics = ({ loaded }: LeadAnalyticsProps) => {
    const [done, setDone] = useState<{
        totalMaximum: boolean;
        lastMonth: boolean;
    }>({ totalMaximum: false, lastMonth: false });
    const documentStyle = getComputedStyle(document.documentElement);
    const [totalMaximum, setTotalMaximum] = useState({
        labels: ['Leads created', 'Remaining leads included in plan'],
        datasets: [
            {
                data: [4, 5],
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
        labels: [
            new Date(),
            new Date(),
            new Date(),
            new Date(),
            new Date(),
            new Date(),
        ].map((date, index) => {
            return date.toLocaleDateString();
        }),
        datasets: [
            {
                label: `Leads generated in ${new Date().toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} `,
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
                '/analytics/leads/month',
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
            console.error('failed');
        }
    };
    const fetchTotalMaximum = async () => {
        try {
            const total = await http.get<number>('/analytics/leads/total');
            const maximum = await http.get<number>('/analytics/leads/maximum');
            setTotalMaximum((prev) => ({
                ...prev,
                datasets: [
                    { ...prev.datasets[0], data: [total, maximum - total] },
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
        fetchTotalMaximum();
    }, []);

    useEffect(() => {
        if (done.totalMaximum && done.lastMonth) {
            loaded();
        }
    }, [done]);
    return (
        <div className='flex items-center justify-around'>
            <div className='h-1/4 w-2/4'>
                <Chart className='w-full' type='bar' data={lastMonth} />
            </div>
            <div className='w-1/4'>
                <Chart className='w-full' type='doughnut' data={totalMaximum} />
            </div>
        </div>
    );
};

export default LeadAnalytics;
