// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const EnergyConsultant = require('../models/EnergyConsultant');
const HouseOwner = require('../models/HouseOwner');
const Analytics = require('../models/Analytics');
const router = express.Router();
const Role = require('../models/Role');
const { transporter } = require('../services/emailService');
// app password tkvb bddt qgau lfef
// ecoAdvisorSeba2025!

router.post('/register/energy-consultant', async (req, res) => {
    const { email, password, firstname, lastname } = req.body;

    // check if email already exists
    const existingConsultant = await EnergyConsultant.findOne({ email });
    if (existingConsultant) {
        return res.status(400).json({ message: 'Email already exists.' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const analytics = new Analytics();
    await analytics.save();
    const subscription = {
        stripeCustomerId: '',
        stripeSubscriptionId: '',
        subscriptionModel: 'Free',
        interval: 'month',
        price: 0.0,
    };
    const energyConsultant = new EnergyConsultant({
        email,
        password: hashed,
        firstname,
        lastname,
        analytics: analytics._id,
        subscription: subscription,
    });
    energyConsultant.validationToken = jwt.sign(
        { email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' },
    );
    energyConsultant.email_validated = false;
    await energyConsultant.save();
    // res.status(201).json({ message: 'EnergyConsultant registered' });

    // send confirmation email
    const mailOptions = {
        from: 'eco.advisor.now@gmail.com',
        to: email,
        subject: 'Registration Confirmation',
        html: `<p>Dear Energy Consultant,</p>
           <p>Thank you for registering with us. Your account has been successfully created.</p>
           <p>Please validate you email address by clicking the link below:</p>
           <p><a href="http://localhost:5173/email-validation?email=${encodeURIComponent(
               email,
           )}&token=${encodeURIComponent(
            energyConsultant.validationToken,
        )}">Validate Email</a></p>
           <p>Best regards,</p>
           <p>Eco Advisor Team</p>`,
    };
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Error sending email:', error);
            return res
                .status(500)
                .json({ message: 'Error sending confirmation email' });
        }
        res.status(201).json({
            message: `EnergyConsultant registered and E-Mail sent to ${email}`,
        });
    });
});

router.post('/forgot-password/energy-consultant', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }
    const energyConsultant = await EnergyConsultant.findOne({ email });
    if (!energyConsultant) {
        return res.status(404).json({ message: 'Energy Consultant not found' });
    }
    // generate a token for password reset
    const resetPasswordToken = jwt.sign({ email }, process.env.JWT_SECRET);
    energyConsultant.resetPasswordToken = resetPasswordToken;
    await energyConsultant.save();
    // send email with reset password link
    const resetLink = `http://localhost:5173/home/reset-password?token=${encodeURI(
        resetPasswordToken,
    )}&email=${encodeURIComponent(email)}`;
    const mailOptions = {
        from: 'eco.advisor.now@gmail.com',
        to: email,
        subject: 'Password Reset Request',
        html: `<p>Dear Energy Consultant,</p>
           <p>Did you request a Password reset? If not, you don't need to do anything.</p>
           <p>If you want to change your password please click on the link below:</p>
           <p><a href="${resetLink}">Reset Password</a></p>
           <p>Best regards,</p>
           <p>Your Eco Advisor Team</p>`,
    };
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Error sending email:', error);
            return res
                .status(500)
                .json({ message: 'Error sending reset password email' });
        }
        res.status(200).json({
            message: `Reset password email sent to ${email}`,
        });
    });
});

router.post('/reset-password/energy-consultant', async (req, res) => {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) {
        return res
            .status(400)
            .json({ message: 'Email, token and new password are required' });
    }
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: 'Server configuration error! JWT_SECRET needed.',
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.email !== email) {
            return res
                .status(400)
                .json({ message: 'Invalid reset password token' });
        }
        const energyConsultant = await EnergyConsultant.findOne({
            email: email,
        });
        // check if the energy consultant has exactly the same resetPasswordToken
        if (energyConsultant.resetPasswordToken !== token) {
            return res
                .status(400)
                .json({ message: 'Invalid reset password token' });
        }

        if (!energyConsultant) {
            return res
                .status(404)
                .json({ message: 'Energy Consultant not found' });
        }
        // hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        energyConsultant.password = hashedPassword;
        energyConsultant.resetPasswordToken = '';
        await energyConsultant.save();
        res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.post('/forgot-password/houseowner', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }
    const houseowner = await HouseOwner.findOne({ email });
    if (!houseowner) {
        return res.status(404).json({ message: 'Houseowner not found' });
    }
    // generate a token for password reset
    const resetPasswordToken = jwt.sign({ email }, process.env.JWT_SECRET);
    houseowner.resetPasswordToken = resetPasswordToken;
    await houseowner.save();
    // send email with reset password link
    const resetLink = `http://localhost:5173/houseowner-portal/reset-password?token=${encodeURI(
        resetPasswordToken,
    )}&email=${encodeURIComponent(email)}`;
    const mailOptions = {
        from: 'eco.advisor.now@gmail.com',
        to: email,
        subject: 'Password Reset Request',
        html: `<p>Dear ${houseowner.firstname} ${houseowner.lastname},</p>
           <p>Did you request a password reset? If not, you don't need to do anything.</p>
           <p>If you want to change your password please click on the link below:</p>
           <p><a href="${resetLink}">Reset Password</a></p>
           <p>Best regards,</p>
           <p>Your Eco Advisor Team</p>`,
    };
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Error sending email:', error);
            return res
                .status(500)
                .json({ message: 'Error sending reset password email' });
        }
        console.log('Email sent:', info.response);
        res.status(200).json({
            message: `Reset password email sent to ${email}`,
        });
    });
});

router.post('/reset-password/houseowner', async (req, res) => {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) {
        return res
            .status(400)
            .json({ message: 'Email, token and new password are required' });
    }
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            error: 'Server error!',
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.email !== email) {
            return res
                .status(400)
                .json({ message: 'Invalid reset password token' });
        }
        const houseowner = await HouseOwner.findOne({
            email: email,
        });
        // check if the energy consultant has exactly the same resetPasswordToken
        if (houseowner.resetPasswordToken !== token) {
            return res
                .status(400)
                .json({ message: 'Invalid reset password token' });
        }

        if (!houseowner) {
            return res
                .status(404)
                .json({ message: 'Energy Consultant not found' });
        }
        // hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        houseowner.password = hashedPassword;
        houseowner.resetPasswordToken = '';
        await houseowner.save();
        res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Login
// Shared helper to generate JWT
function generateToken(user) {
    return jwt.sign(
        { userId: user._id, role: user.__t },
        process.env.JWT_SECRET,
        { expiresIn: '5h' },
    );
}

// Shared response structure
function sendLoginResponse(res, user) {
    const token = generateToken(user);
    const userRole =
        user.__t ||
        (user instanceof EnergyConsultant
            ? Role.ENERGY_CONSULTANT
            : Role.HOUSE_OWNER);
    return res.json({
        user: {
            token: token,
            id: user._id,
            email: user.email,
            role: userRole,
            firstname: user.firstname,
            lastname: user.lastname,
        },
    });
}

// Energy Consultant Login
router.post('/login/energy-consultant', async (req, res) => {
    const { email, password } = req.body;

    const user = await EnergyConsultant.findOne({ email }).select(
        '+__t +password',
    );

    const isEmailValidated = user && user.email_validated;
    if (!isEmailValidated) {
        return res.status(401).json({
            message: 'Email not validated. Please check your email for validation link.',
        });
    }

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    return sendLoginResponse(res, user);
});

// House Owner Login
router.post('/login/houseowner', async (req, res) => {
    const { email, password } = req.body;

    const user = await HouseOwner.findOne({ email }).select('+__t +password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    return sendLoginResponse(res, user);
});

// Validate Email
router.post('/validate-email', async (req, res) => {
    const { email, token } = req.body;
    if (!email || !token) {
        return res
            .status(400)
            .json({ message: 'Email and token are required' });
    }
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: 'Server configuration error! JWT_SECRET needed.',
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.email !== email) {
            return res
                .status(400)
                .json({ message: 'Invalid validation token' });
        }

        const energyConsultant = await EnergyConsultant.findOne({
            email: email,
        });
        if (!energyConsultant) {
            return res
                .status(404)
                .json({ message: 'Energy Consultant not found' });
        }

        energyConsultant.email_validated = true;
        energyConsultant.validationToken = null; // Clear the validation token
        await energyConsultant.save();

        res.status(200).json({ message: 'Email validated successfully' });
    } catch (error) {
        console.error('Error validating email:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;
