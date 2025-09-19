# Run with docker-compose/docker compose

In order to run the Backend and Frontend in docker move the docker-compose.yml up into the parent directory.
Then execute in the parent directory:

```bash
docker-compose up --build
```

Or:

```bash
docker compose up --build
```

This depends on your docker installation.

# Start the Backend locally

1. Install packages

```bash
npm install
```

2. Install stripe-cli: https://docs.stripe.com/stripe-cli

3. Log into your stripe account and let it listen to the webhook of this backend

```bash
stripe login
stripe listen --forward-to localhost:5000/stripe/webhook
```

Note: When the application runs inside a Docker container, Stripe cannot access the webhooks directly. However, webhooks are a reliable way to update backend data based on specific events. As a workaround, we implemented some "dirty" logic outside the webhooks to replicate their intended behavior. <br>
This is what ChatGPT says about the issue:
Stripe webhooks require a publicly accessible URL.
Docker containers typically run in isolated local networks, inaccessible from Stripe.
Without extra setup (like port forwarding or a tunnel), Stripe can't reach webhooks inside the container.
This leads to “dirty” (unreliable or redundant) logic placed elsewhere to mimic webhook effects.
Webhooks should be the source of truth for Stripe event handling.

To use stripe, use the test credit card with credit card number 4242 4242 4242 4242 (8x 42) with arbitrary expiration date in the future, arbirtrary CVC and name.

4. Serve backend

```bash
npm start
```

to start the backend (express) application.

# Test user

energyConsultant-test-user:
E-Mail: talol77677@hadvar.com
Password: password123!

houseowner-test-user:
E-Mail: dexabap759@dariolo.com
Password: password123!

Note: To test the chat between an Energy Consultant and a House Owner, open one of the two roles in an incognito window. We use JWTs (JSON Web Tokens) for authentication. If you sign in as an Energy Consultant and then switch to a House Owner account in the same browser, the token will be overwritten - logging out the previous user.
