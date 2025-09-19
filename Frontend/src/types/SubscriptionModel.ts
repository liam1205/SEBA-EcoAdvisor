export const SubscriptionModel = {
    FREE: 'Free',
    SMALL: 'Small',
    LARGE: 'Large',
    UNLIMITED: 'Unlimited',
} as const;

export type SubscriptionModel =
    (typeof SubscriptionModel)[keyof typeof SubscriptionModel];

export type Model = {
    name: SubscriptionModel;
    interval: string;
    price: number;
    advantages: string[];
};
