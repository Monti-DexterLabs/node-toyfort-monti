const nodemailer = require("nodemailer");
const { getGeneralSettings } = require("../queries/auth.query");
require("dotenv").config();

const createTransporter = async () => {
    const genralSettings = await getGeneralSettings();
    console.log(genralSettings);
    return

    return nodemailer.createTransport({
        host: "smtp-mail.outlook.com",
        secureConnection: false,
        port: 587,
        auth: {
            user: genralSettings,
            pass: process.env.SMTP_PASS
        },
        tls: {
            ciphers: "SSLv3"
        }
    });
}

function sendOtpEmail(toEmail, subject, userName, message) {
    const mailOptions = {
        from: `"Toyfort" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: subject,
        text: `Dear ${userName},
        ${message}
        Thank you,
        The Toyfort - Where Every Smile Counts`
    };
    createTransporter().then(transporter => {
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("Error sending email");
            }
        });
    });
}

function sendOtpEmailWithCC(toEmail, toCC, subject, userName, message) {
    const mailOptions = {
        from: `"Let's Konstruct" <${process.env.SMTP_USER}>`,
        to: toEmail,
        cc: toCC,
        subject: subject,
        text: `Dear ${userName},

${message}

Thank you,  
LetsKonstruct - Building Simplified`
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log("Error sending email");
        }
        console.log("Email Send");
    });
}

module.exports = { sendOtpEmail, sendOtpEmailWithCC };