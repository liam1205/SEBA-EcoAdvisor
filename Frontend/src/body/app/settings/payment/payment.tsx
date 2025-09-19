import { use, useEffect, useRef, useState } from 'react';
import {
    SubscriptionModel,
    type Model,
} from '../../../../types/SubscriptionModel';
import { useToast } from '../../../../utils/ToastProvider';
import PricingCard from './pricing-card';
import { loadStripe } from '@stripe/stripe-js';
import { http } from '../../../../../services/http';
import type { EnergyConsultant } from '../../../../types/EnergyConsultant';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { SelectButton } from 'primereact/selectbutton';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Chip } from 'primereact/chip';
import { useAuth } from '../../../../utils/AuthProvider';
import { useSpinner } from '../../../../utils/SpinnerProvider';
import useChatStore from '../../../../stores/chat-store';

const STRIPE_KEY =
    'pk_test_51RbMx6EPgRaH9L9m9yD1d0YPBlKI4SO2zzoE8R76uDdYIimSc2HUQ3OqR3weK3f8dB3cKhCxsbykKBIUcSND8vyT00AxXTg14Q';

const Payment = () => {
    const { user, isUserLoadingFromStorage } = useAuth();
    const id = user?.id;

    const { showToast } = useToast();
    const { showSpinner, hideSpinner } = useSpinner();
    const { getChatOverviews } = useChatStore();

    const models: Model[] = [
        {
            name: SubscriptionModel.FREE,
            interval: 'month',
            price: 0.0,
            advantages: [
                'Free trial',
                'Manage up to 2 customers',
                'Generate up to 2 links each month',
            ],
        },
        {
            name: SubscriptionModel.SMALL,
            interval: 'month',
            price: 9.99,
            advantages: [
                'Manage up to 10 customers',
                'Generate up to 10 links each month',
            ],
        },
        {
            name: SubscriptionModel.LARGE,
            interval: 'month',
            price: 29.99,
            advantages: [
                'Save ~40%',
                'Manage up to 50 customers',
                'Generate up to 50 links each month',
            ],
        },
        {
            name: SubscriptionModel.UNLIMITED,
            interval: 'month',
            price: 59.99,
            advantages: [
                'Save BIG TIME',
                'Manage unlimited customers',
                'Generate unlimited links each month',
            ],
        },
        {
            name: SubscriptionModel.FREE,
            interval: 'year',
            price: 0.0,
            advantages: [
                'Free trial',
                'Manage up to 2 customers',
                'Generate up to 2 links each month',
            ],
        },
        {
            name: SubscriptionModel.SMALL,
            interval: 'year',
            price: 99.99,
            advantages: [
                'Save 2 months worth of subscription fee',
                'Manage up to 10 customers',
                'Generate up to 10 links each month',
            ],
        },
        {
            name: SubscriptionModel.LARGE,
            interval: 'year',
            price: 299.99,
            advantages: [
                'Save 2 months worth of subscription fee',
                'Manage up to 50 customers',
                'Generate up to 50 links each month',
            ],
        },
        {
            name: SubscriptionModel.UNLIMITED,
            interval: 'year',
            price: 599.99,
            advantages: [
                'Save 2 months worth of subscription fee',
                'Manage unlimited customers',
                'Generate unlimited links each month',
            ],
        },
    ];

    const [selected, setSelected] = useState<Model>();

    const intervalOptions: {
        label: string;
        value: string;
    }[] = [
        { label: 'Monthly', value: 'month' },
        { label: 'Annually', value: 'year' },
    ];
    const [interval, setInterval] = useState<string>();

    // payment checkout
    const makePayment = async (model: Model) => {
        const stripe = await loadStripe(STRIPE_KEY!);

        const body = {
            amount: model.price,
            subscriptionModel: model.name,
            interval: model.interval,
        };

        showSpinner();
        http.post<{ id: string }>(`/energy-consultants/checkout`, body)
            .then((res) => {
                if (
                    Object.keys(res).length === 1 &&
                    res.hasOwnProperty('message')
                ) {
                    setSelected(model);
                    getChatOverviews(); // Refresh chat overviews after payment modification
                    showToast({
                        severity: 'success',
                        summary: 'Plan successfully changed',
                        detail: `Your plan has been adjusted to ${model.name}. You will be paying ${model.price}€ per ${model.interval} from now on.`,
                        life: 3000,
                    });
                } else {
                    stripe
                        ?.redirectToCheckout({
                            sessionId: res.id,
                        })
                        .then((data) => {
                            setSelected(model);
                            getChatOverviews(); // Refresh chat overviews after payment modification
                        })
                        .catch((err) => {
                            console.error(err);
                        });
                }
                hideSpinner();
            })
            .catch((error) => {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: `There has been an error.`,
                    life: 3000,
                });
                console.error('Error: ', error);
            });
    };

    const [confirm, setConfirm] = useState<{ visible: boolean; model: Model }>({
        visible: false,
        model: models[0],
    });

    const accept = () => {
        makePayment(confirm.model);
    };

    const reject = () => {
        setConfirm((prev) => ({ ...prev, visible: false }));
    };

    // modify payment information
    const handleManagePayment = () => {
        let body = {};
        http.post<{ url: string }>(
            `/energy-consultants/modify-payment-information`,
            body,
        ).then((res) => {
            let url = res?.url;
            window.location.href = url;
        });
    };

    // current plan
    const overlayPlan = useRef<OverlayPanel>(null);

    // misc
    const [paymentDetailsGiven, setPaymentDetailsGiven] = useState(false);

    const fetchVisibilityPaymentModification = async () => {
        try {
            const res = await http.get<{ available: boolean }>(
                `/energy-consultants/show-manage-payment`,
            );

            setPaymentDetailsGiven(res.available);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchConsultant = async () => {
        if (!isUserLoadingFromStorage) {
            try {
                showSpinner();
                const consultant = await http.get<EnergyConsultant>(
                    `/energy-consultants/single`,
                );

                try {
                    const data = await http.get<{
                        price: number;
                        interval: string;
                        subscriptionModel: SubscriptionModel;
                    }>(`/energy-consultants/subscription`);
                    const model = models.find(
                        (model) =>
                            model.name === data.subscriptionModel &&
                            model.interval === data.interval,
                    );
                    setSelected(model);
                    setInterval(data.interval);
                    hideSpinner();
                } catch (err) {
                    hideSpinner();
                    console.error(err);
                }
            } catch (error) {
                hideSpinner();
                return console.error('Error: ', error);
            }
        }
    };

    useEffect(() => {
        fetchConsultant();
    }, [user, isUserLoadingFromStorage]);

    useEffect(() => {
        if (!id) return;
        fetchVisibilityPaymentModification();
    }, [id]);

    return (
        <div className='flex h-full w-full flex-col gap-3'>
            <div className='flex items-center justify-between'>
                <div>
                    <Button
                        icon='pi pi-cog'
                        label='Manage Payment'
                        text
                        className='h-8 w-fit'
                        onClick={handleManagePayment}
                        disabled={!paymentDetailsGiven}
                    />
                </div>
                <div>
                    <OverlayPanel ref={overlayPlan}>
                        <div className='flex flex-col gap-3'>
                            <Chip
                                label={selected?.name}
                                className='w-fit text-blue-500'
                            ></Chip>
                            <Chip
                                label={selected?.price + '€'}
                                className='w-fit'
                            ></Chip>
                            <Chip
                                label={'per ' + selected?.interval}
                                className='w-fit'
                            ></Chip>
                        </div>
                    </OverlayPanel>
                    <Button
                        className='h-8 w-fit'
                        text
                        icon='pi pi-eye'
                        label='Current Plan'
                        onClick={(e) => overlayPlan.current?.toggle(e)}
                    ></Button>
                </div>
            </div>
            <div className='flex justify-between'>
                <h1 className='text-2xl font-bold'>Choose your plan</h1>
            </div>
            <div className='flex w-full flex-col items-center justify-center'>
                <SelectButton
                    value={interval}
                    onChange={(e) => setInterval(e.value)}
                    options={intervalOptions}
                    pt={{
                        root: { className: 'h-8 w-fit' },
                        button: { className: 'h-8 px-4 text-sm' },
                    }}
                />
            </div>
            <div className='flex h-full w-full flex-col gap-4 lg:flex-row'>
                {models
                    .filter((model) => model.interval === interval)
                    .map((model) => (
                        <div className='w-full' key={model.name}>
                            <div className='3xl:w-1/4 h-full'>
                                <ConfirmDialog
                                    group='declarative'
                                    visible={confirm.visible}
                                    onHide={() =>
                                        setConfirm((prev) => ({
                                            ...prev,
                                            visible: false,
                                        }))
                                    }
                                    message='The following steps may incur costs. For this, your previously entered credit card data will be used. Are you sure you want to purchase this subscription model?'
                                    header='Confirmation'
                                    icon='pi pi-exclamation-triangle'
                                    accept={() => accept()}
                                    reject={reject}
                                />
                                <PricingCard
                                    recommended={
                                        model.name ===
                                            SubscriptionModel.LARGE &&
                                        model.interval === 'year'
                                    }
                                    selected={
                                        model.name === selected?.name &&
                                        model.interval === selected.interval
                                    }
                                    name={model.name}
                                    price={{
                                        amount: model.price,
                                        model: model.interval,
                                    }}
                                    options={model.advantages}
                                    onSelect={() => {
                                        setConfirm(() => ({
                                            visible: true,
                                            model: model,
                                        }));
                                    }}
                                ></PricingCard>
                            </div>
                        </div>
                    ))}
            </div>
        </div>
    );
};

export default Payment;
