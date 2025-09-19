require('dotenv').config();
const express = require('express');
const { io, app, server } = require('./util/socket');
const cors = require('cors');
const connectDB = require('./db');
const userRoutes = require('./routes/userRoutes');
const energyConsultantRoutes = require('./routes/energyConsultantRoutes');
const houseOwnerRoutes = require('./routes/energyConsultantRoutes/houseOwnerRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const projectRoutes = require('./routes/projectRoutes');
const houseownerPortalRoutes = require('./routes/houseownerPortalRoutes');
const messageRoutes = require('./routes/messageRoutes');
const documentRoutes = require('./routes/documentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const authRoutes = require('./routes/auth');
const stripeRoutes = require('./routes/stripeRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const Role = require('./models/Role');

const solarRoutes = require('./routes/solarRoutes');

const pdfRoutes = require('./routes/pdfRoutes');

require('dotenv').config();

const PORT = 5000;

// stripe webhook
app.use('/stripe', stripeRoutes);

// Middleware
app.use(cors());
app.use(express.json({ limit: '5mb' })); // needed for sending pictures...
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// DB verbinden
connectDB();

// Routen
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use(
    '/api/energy-consultants',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    energyConsultantRoutes,
);
app.use(
    '/api/houseowners',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    houseOwnerRoutes,
);
app.use(
    '/api/properties',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    propertyRoutes,
);
app.use(
    '/api/projects',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    projectRoutes,
);
app.use('/api/messages', authMiddleware.checkAuthentication, messageRoutes);
app.use(
    '/api/houseowner-portal',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.HOUSE_OWNER),
    houseownerPortalRoutes,
);
app.use(
    '/api/documents',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    documentRoutes,
);
app.use(
    '/api/solar',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole('EnergyConsultant'),
    solarRoutes,
);
app.use(
    '/api/pdf',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole('EnergyConsultant'),
    pdfRoutes,
);
app.use(
    '/api/analytics',
    authMiddleware.checkAuthentication,
    authMiddleware.checkRole('EnergyConsultant'),
    analyticsRoutes,
);

app.get('/protected', authMiddleware.checkAuthentication, (req, res) => {
    res.json({ message: 'This is a protected route', user: req.user });
});

// Server starten
server.listen(PORT, () => {
    console.log(`🚀 Server läuft auf http://localhost:${PORT}`);
});
