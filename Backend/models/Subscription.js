const mongoose = require('mongoose');

const SubscriptionModel = Object.freeze({
    FREE: 'Free',
    SMALL: 'Small',
    LARGE: 'Large',
    UNLIMITED: 'Unlimited',
});

exports.subscriptionLimits = {
    [SubscriptionModel.FREE]: {
        maxHouseOwners: 2,
        maxLeads: 2,
    },
    [SubscriptionModel.SMALL]: {
        maxHouseOwners: 10,
        maxLeads: 10,
    },
    [SubscriptionModel.LARGE]: {
        maxHouseOwners: 50,
        maxLeads: 50,
    },
    [SubscriptionModel.UNLIMITED]: {
        maxHouseOwners: 9999,
        maxLeads: 9999,
    },
};

exports.Subscription = new mongoose.Schema(
    {
        stripeCustomerId: { type: String, required: false },
        stripeSubscriptionId: { type: String, required: false },
        subscriptionModel: {
            type: String,
            enum: Object.values(SubscriptionModel),
            default: SubscriptionModel.FREE,
        },
        interval: { type: String, required: false, default: 'month' },
        price: { type: Number, required: false, default: 0.0 },
    },
    { _id: false },
);

module.exports.SubscriptionModel = SubscriptionModel;
