// lib/email/mailer.js
import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html }) => {

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        debug: true, // Enable debug logs
        logger: true // Enable logger
    });

    // Test the connection first
    try {
        await transporter.verify();
    } catch (verifyError) {
        throw new Error(`SMTP connection failed: ${verifyError.message}`);
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject,
        html,
    };

    console.log("📮 Sending email with options:", {
        from: mailOptions.from,
        to: mailOptions.to,
        subject: mailOptions.subject
    });

    try {
        return await transporter.sendMail(mailOptions);
    } catch (error) {
        throw error;
    }
};

//
// // lib/email/sendEmail.js
// import nodemailer from "nodemailer";
//
// export const sendEmail = async ({ to, subject, html }) => {
//     const transporter = nodemailer.createTransport({
//         host: "smtp.gmail.com",          // SMTP server address (for Gmail)
//         port: 587,                       // Port for TLS (secure email sending)
//         secure: false,                   // Use TLS, not SSL (false = TLS)
//         auth: {
//             user: process.env.EMAIL_USER, // your email address
//             pass: process.env.EMAIL_PASS, // your app password (not your real password)
//         },
//     });
//
//     const mailOptions = {
//         from: `"Top Gamers" <${process.env.EMAIL_USER}>`,
//         to,
//         subject,
//         html,
//     };
//
//     await transporter.sendMail(mailOptions);
// };
