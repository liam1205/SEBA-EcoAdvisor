const EnergyConsultant = require('../models/EnergyConsultant');
const Analytics = require('../models/Analytics');
const {
    SubscriptionModel,
    subscriptionLimits,
} = require('../models/Subscription');
const {
    updateMaxLeads,
    updateMaxHouseOwners,
} = require('../services/analyticsService');

const stripe = require('stripe')(process.env.STRIPE_PRIVATE_KEY);

exports.getEnergyConsultants = async (req, res) => {
    try {
        if (!req.user._id) {
            return res.status(404).json({ error: 'Not authorized' });
        }
        const consultants = await EnergyConsultant.find().populate(
            'houseOwner',
        );
        res.json(consultants);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getEnergyConsultantById = async (req, res) => {
    try {
        const consultant = await EnergyConsultant.findById(
            req.user._id,
        ).populate('houseOwner profile');

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }
        res.json(consultant);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.createEnergyConsultant = async (req, res) => {
    try {
        const analytics = new Analytics();
        await analytics.save();

        const consultantData = {
            ...req.body,
            analytics: analytics._id,
        };
        const consultant = new EnergyConsultant(consultantData);
        await consultant.save();
        res.status(201).json(consultant);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.deleteEnergyConsultantById = async (req, res) => {
    try {
        const consultant = await EnergyConsultant.findByIdAndDelete(
            req.params.id,
        );
        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }
        res.sendStatus(204);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.updateEnergyConsultantProfile = async (req, res) => {
    try {
        const { firstname, lastname, email, street, extra, postcode, city } =
            req.body;
        const consultant = await EnergyConsultant.findById(req.user._id);

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }
        // Update profile fields
        consultant.firstname = firstname;
        consultant.lastname = lastname;
        consultant.email = email;
        if (!consultant.address) {
            consultant.address = {};
        }
        consultant.address.street = street;
        consultant.address.extraInfo = extra;
        consultant.address.postCode = postcode;
        consultant.address.city = city;

        await consultant.save();
        res.status(200).json(consultant);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.updateEnergyConsultantPortrait = async (req, res) => {
    try {
        const update = { ...req.body };

        if (req.file) {
            update['profile.picture'] = {
                data: req.file.buffer,
                contentType: req.file.mimetype,
            };
        }

        const consultant = await EnergyConsultant.findByIdAndUpdate(
            req.user._id,
            { $set: update },
            { new: true, lean: true },
        );

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }
        res.json(consultant);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.initiateStripeCheckoutSession = async (req, res) => {
    try {
        let {
            amount, // integer
            subscriptionModel, // Free, Small, Large, Unlimited
            interval, // month, year
        } = req.body;
        const consultantId = String(req.user._id);

        const consultant = await EnergyConsultant.findById(consultantId);
        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }

        // 1. customer creation
        let stripeCustomer;
        // Customer has not been created yet
        if (
            !consultant.subscription.stripeCustomerId ||
            consultant.subscription.stripeCustomerId === ''
        ) {
            // Create new customer
            stripeCustomer = await stripe.customers.create({
                metadata: { consultantId },
                email: consultant.email,
                name: consultant.firstname + consultant.lastname,
            });
            await EnergyConsultant.findByIdAndUpdate(consultantId, {
                $set: { 'subscription.stripeCustomerId': stripeCustomer.id },
            });
        } else {
            // Retrieve existing customer
            stripeCustomer = await stripe.customers.retrieve(
                consultant.subscription.stripeCustomerId,
            );
        }

        // 2. subscription creation
        // List subscriptions for customer
        const subs = await stripe.subscriptions.list({
            customer: stripeCustomer.id,
            status: 'active',
            limit: 1,
        });
        // Create price definition of the subscription
        const price = await stripe.prices.create({
            unit_amount: Math.round(amount * 100), // convert euro to cents
            currency: 'eur',
            recurring: { interval: interval },
            product_data: {
                name: subscriptionModel,
            },
        });
        if (subs.data.length === 0) {
            // Create new subscription using checkout session
            // 3. checkout session creation
            const stripeCheckoutSession = await stripe.checkout.sessions.create(
                {
                    customer: stripeCustomer.id,
                    mode: 'subscription',
                    line_items: [{ price: price.id, quantity: 1 }],
                    subscription_data: {
                        metadata: {
                            consultantId: consultantId,
                            subscriptionModel: subscriptionModel,
                        },
                    },
                    success_url:
                        'http://localhost:5173/app/profile?successful=true',
                    cancel_url:
                        'http://localhost:5173/app/profile?successful=false',
                },
            );
            res.status(200).json({
                id: stripeCheckoutSession.id,
                paymentStatus: stripeCheckoutSession.payment_status,
            });

            await setStripeSubscriptionAccordingToStripeCustomerId(
                stripeCustomer.id,
            );
        } else {
            // Update active subscription
            const currentItemId = subs.data[0].items.data[0].id;
            stripeSubscription = await stripe.subscriptions.update(
                subs.data[0].id,
                {
                    items: [
                        {
                            id: currentItemId,
                            price: price.id,
                        },
                    ],
                    proration_behavior: 'create_prorations',
                    metadata: {
                        consultantId: consultantId,
                        subscriptionModel: subscriptionModel,
                    },
                },
            );

            await setStripeSubscriptionAccordingToStripeCustomerId(
                stripeCustomer.id,
            );
            res.status(200).json({
                message: `Your plan has been adjusted to ${amount}€ and you can now use the ${subscriptionModel} plan.`,
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: `Server side error: ${err}`,
        });
    }
};

exports.initiateStripePaymentModificationSession = async (req, res) => {
    try {
        const consultantId = req.user._id;

        const consultant = await EnergyConsultant.findById(consultantId).select(
            'subscription',
        );

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }

        const customerId = consultant.subscription.stripeCustomerId;

        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: 'http://localhost:5173/app/profile?successful=true',
        });

        res.status(200).json({ url: session.url });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create portal session' });
    }
};

const setStripeSubscriptionAccordingToStripeCustomerId = async (
    stripeCustomerId,
) => {
    try {
        let stop;
        let customer;
        let subscriptions;
        let subscription;
        while (!stop) {
            console.log(
                'This is a loop to wait for the subscription to be created. It is intended to be used when the stripe webhook is not working. Do not worry if that prints many things while creating a new subscription.',
            );

            customer = await stripe.customers.retrieve(stripeCustomerId);

            subscriptions = await stripe.subscriptions.list({
                customer: stripeCustomerId,
            });

            if (subscriptions.data.length > 0) {
                stop = true;
            }
        }

        subscription = await stripe.subscriptions.retrieve(
            subscriptions.data[0].id,
        );

        const consultantId = subscription.metadata.consultantId;
        const subscriptionModel = subscription.metadata.subscriptionModel;
        const price = subscription.plan.amount / 100;
        const interval = subscription.plan.interval;
        const subscriptionId = subscription.id;

        const consultant = await EnergyConsultant.findByIdAndUpdate(
            consultantId,
            {
                'subscription.stripeSubscriptionId': subscriptionId,
                'subscription.subscriptionModel': subscriptionModel,
                'subscription.interval': interval,
                'subscription.price': price,
            },
        );

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }

        const maxHouseOwners =
            subscriptionLimits[subscriptionModel].maxHouseOwners;
        const maxLeads = subscriptionLimits[subscriptionModel].maxLeads;
        updateMaxHouseOwners(consultantId, maxHouseOwners);
        updateMaxLeads(consultantId, maxLeads);
    } catch (err) {
        console.error(
            `Error setting subscription for customer ${stripeCustomerId}:`,
            err,
        );
    }
};

/* 
The webhooks only work when the whole application is NOT run in a docker container. This is because stripe cannot access the localhost of the docker container.
I handled all of that stuff above within the setStripeSubscriptionAccordingToStripeCustomerId method for now. The cleaner and more reliant way would be to use the webhook.
PS: The webhook works if the frontend is run using "npm run dev" and the backend is run using "npm run start" and the stripe webhook is listend to by using "stripe listen --forward-to localhost:5000/stripe/webhook".
    This would require to login to stripe.
PPS: Since stripe cannot access the docker containter, the console logs many 404 errors. These can be ignored in this case.
*/
exports.stripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET,
        );
    } catch (err) {
        console.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    let consultant;

    let subscriptionId;
    let subscription;
    let consultantId;
    let subscriptionModel;
    let interval;
    let price;
    let maxHouseOwners;
    let maxLeads;
    switch (event.type) {
        case 'checkout.session.completed':
            subscriptionId = event.data.object.subscription;
            subscription = await stripe.subscriptions.retrieve(subscriptionId);
            consultantId = subscription.metadata.consultantId;
            subscriptionModel = subscription.metadata.subscriptionModel;
            price = subscription.items.data[0].price.unit_amount / 100;
            interval = subscription.items.data[0].price.recurring.interval;

            consultant = await EnergyConsultant.findByIdAndUpdate(
                consultantId,
                {
                    $set: {
                        'subscription.subscriptionModel': subscriptionModel,
                        'subscription.interval': interval,
                        'subscription.price': price,
                    },
                },
            );
            maxHouseOwners =
                subscriptionLimits[subscriptionModel].maxHouseOwners;
            maxLeads = subscriptionLimits[subscriptionModel].maxLeads;
            updateMaxHouseOwners(consultantId, maxHouseOwners);
            updateMaxLeads(consultantId, maxLeads);
            break;
        case 'customer.subscription.deleted':
            subscription = event.data.object;
            consultantId = subscription.metadata.consultantId;

            consultant = await EnergyConsultant.findByIdAndUpdate(
                consultantId,
                {
                    $set: {
                        'subscription.subscriptionModel':
                            SubscriptionModel.FREE,
                        'subscription.stripeCustomerId': '',
                        'subscription.interval': interval,
                        'subscription.price': price,
                    },
                },
            );
            maxHouseOwners =
                subscriptionLimits[subscriptionModel].maxHouseOwners;
            maxLeads = subscriptionLimits[subscriptionModel].maxLeads;
            updateMaxHouseOwners(consultantId, maxHouseOwners);
            updateMaxLeads(consultantId, maxLeads);
            break;
        case 'customer.subscription.updated':
            subscription = event.data.object;
            consultantId = subscription.metadata.consultantId;
            subscriptionModel = subscription.metadata.subscriptionModel;
            price = subscription.items.data[0].price.unit_amount / 100;
            interval = subscription.items.data[0].price.recurring.interval;

            consultant = await EnergyConsultant.findByIdAndUpdate(
                consultantId,
                {
                    $set: {
                        'subscription.subscriptionModel': subscriptionModel,
                        'subscription.interval': interval,
                        'subscription.price': price,
                    },
                },
            );

            maxHouseOwners =
                subscriptionLimits[subscriptionModel].maxHouseOwners;
            maxLeads = subscriptionLimits[subscriptionModel].maxLeads;

            updateMaxHouseOwners(consultantId, maxHouseOwners);
            updateMaxLeads(consultantId, maxLeads);
            break;
    }

    res.status(200).json({ received: true });
};

exports.getManagePaymentVisibility = async (req, res) => {
    try {
        const consultantId = req.user._id;
        const consultant = await EnergyConsultant.findById(consultantId)
            .select('subscription')
            .exec();

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }

        const stripeCustomerId = consultant.subscription.stripeCustomerId;

        if (!stripeCustomerId || stripeCustomerId === '') {
            res.status(200).json({ available: false });
        } else {
            res.status(200).json({ available: true });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSubscriptionModel = async (req, res) => {
    try {
        const consultantId = req.user._id;
        const consultant = await EnergyConsultant.findById(consultantId)
            .select('subscription')
            .exec();

        if (!consultant) {
            return res.status(404).json({ error: 'Not authorized' });
        }

        res.status(200).json({
            price: consultant.subscription.price,
            interval: consultant.subscription.interval,
            subscriptionModel: consultant.subscription.subscriptionModel,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
