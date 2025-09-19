const nodemailer = require('nodemailer');

exports.transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

exports.getHouseOwnerWelcomeEmail = (
    houseOwnerName,
    consultantName,
    email,
    password,
    loginUrl,
) => {
    return {
        subject: 'Welcome to Eco Advisor - Your Account Details',
        html: `
                        <!DOCTYPE html>
                        <html>
                        <head>
                            <meta charset="utf-8">
                            <style>
                                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                                .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                                .content { padding: 30px 20px; background-color: #f9f9f9; }
                                .password-box { 
                                    background-color: #e8f5e8; 
                                    border: 2px solid #4CAF50; 
                                    padding: 20px; 
                                    margin: 25px 0; 
                                    text-align: center; 
                                    border-radius: 8px;
                                }
                                .password { 
                                    font-size: 24px; 
                                    font-weight: bold; 
                                    color: #2e7d32; 
                                    font-family: 'Courier New', monospace; 
                                    background-color: white;
                                    padding: 10px;
                                    border-radius: 4px;
                                    margin: 10px 0;
                                }
                                .btn { 
                                    background-color: #4CAF50; 
                                    color: white !important; 
                                    padding: 15px 30px; 
                                    text-decoration: none; 
                                    border-radius: 6px; 
                                    display: inline-block; 
                                    margin: 20px 0;
                                    font-weight: bold;
                                }
                                .footer { text-align: center; margin-top: 30px; color: #666; padding: 20px; }
                                .warning { color: #d32f2f; font-size: 14px; margin-top: 10px; }
                                ul { padding-left: 20px; }
                                li { margin: 8px 0; }
                            </style>
                        </head>
                        <body>
                            <div class="container">
                                <div class="header">
                                    <h1>🌱 Welcome to Eco Advisor!</h1>
                                </div>
                                <div class="content">
                                    <p>Dear <strong>${houseOwnerName}</strong>,</p>
                                    
                                    <p>Great news! <strong>${consultantName}</strong> has created your personal account on the Eco Advisor platform. You now have access to your energy consultation dashboard where you can:</p>
                                    
                                    <ul>
                                        <li>📊 Track your energy projects and progress</li>
                                        <li>💬 Communicate directly with your energy consultant</li>
                                    </ul>
                                    
                                    <div class="password-box">
                                        <p><strong>🔐 Your Login Credentials:</strong></p>
                                        <p><strong>Email:</strong> ${email}</p>
                                        <p><strong>Temporary Password:</strong></p>
                                        <div class="password">${password}</div>
                                        <p class="warning">⚠️ Please change this password immediately after your first login for security!</p>
                                    </div>
                                    
                                    <div style="text-align: center;">
                                        <a href="${loginUrl}" class="btn">🚀 Access Your Account</a>
                                    </div>
                                    
                                    <p><strong>Getting Started:</strong></p>
                                    <ol>
                                        <li>Click the "Access Your Account" button above</li>
                                        <li>Login with your email and the temporary password provided</li>
                                        <li>Change your password in your account settings which can be found by clicking on your name in the side bar</li>
                                        <li>Explore your personalized energy consultation dashboard</li>
                                    </ol>
                                    
                                    <p>If you have any questions or need assistance, feel free to reach out to <strong>${consultantName}</strong> through the platform's messaging system.</p>
                                </div>
                                <div class="footer">
                                    <p><strong>Best regards,</strong><br>🌍 The Eco Advisor Team</p>
                                    <p><small>This email was sent because your energy consultant created an account for you. If you believe this was sent in error, please contact your consultant.</small></p>
                                </div>
                            </div>
                        </body>
                        </html>
                    `,
    };
};
