import { Chart } from 'primereact/chart';
import { useEffect, useState } from 'react';
import { http } from '../../../../services/http';
import { Message } from 'primereact/message';

type MessageAnalyticsProps = {
    loaded: (failed?: boolean) => void;
};

const MessageAnalytics = ({ loaded }: MessageAnalyticsProps) => {
    const [done, setDone] = useState<{
        readUnread: boolean;
        lastMonth: boolean;
    }>({ readUnread: false, lastMonth: false });
    const documentStyle = getComputedStyle(document.documentElement);
    const [readUnread, setReadUnread] = useState({
        labels: ['Read Messages', 'Unread Messages'],
        datasets: [
            {
                data: [4, 5],
                backgroundColor: [
                    documentStyle.getPropertyValue('--blue-100'),
                    documentStyle.getPropertyValue('--red-100'),
                ],
                hoverBackgroundColor: [
                    documentStyle.getPropertyValue('--blue-200'),
                    documentStyle.getPropertyValue('--red-200'),
                ],
                borderColor: [
                    documentStyle.getPropertyValue('--blue-500'),
                    documentStyle.getPropertyValue('--red-500'),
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
                label: `Customers reached in ${new Date().toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })} `,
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
                '/analytics/messages/month',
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
    const fetchReadUnread = async () => {
        try {
            const read = await http.get<number>('/analytics/messages/read');
            const unread = await http.get<number>('/analytics/messages/unread');
            setReadUnread((prev) => ({
                ...prev,
                datasets: [{ ...prev.datasets[0], data: [read, unread] }],
            }));
            setDone((prev) => ({ ...prev, readUnread: true }));
        } catch (e) {
            loaded(true);
            console.error('failed');
        }
    };
    useEffect(() => {
        fetchLastMonth();
        fetchReadUnread();
    }, []);

    useEffect(() => {
        if (done.readUnread && done.lastMonth) {
            loaded();
        }
    }, [done]);
    return (
        <div className='flex items-center justify-around'>
            <div className='h-1/4 w-2/4'>
                <Chart className='w-full' type='bar' data={lastMonth} />
            </div>
            <div className='w-1/4'>
                {readUnread.datasets[0].data[0] +
                    readUnread.datasets[0].data[1] >
                    0 && (
                    <>
                        <Chart
                            className='w-full'
                            type='doughnut'
                            data={readUnread}
                        />
                    </>
                )}
                {readUnread.datasets[0].data[0] +
                    readUnread.datasets[0].data[1] ===
                    0 && (
                    <Message
                        text='This becomes available once you have contacted your first customer.'
                        severity='info'
                    ></Message>
                )}
            </div>
        </div>
    );
};

export default MessageAnalytics;
