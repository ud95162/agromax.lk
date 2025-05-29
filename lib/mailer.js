// lib/email/mailer.js
import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html }) => {
    console.log("📮 === EMAIL SENDING DEBUG ===");
    console.log("📮 EMAIL_USER:", process.env.EMAIL_USER);
    console.log("📮 EMAIL_PASS exists:", !!process.env.EMAIL_PASS);
    console.log("📮 EMAIL_PASS length:", process.env.EMAIL_PASS?.length);
    console.log("📮 Recipient:", to);
    console.log("📮 Subject:", subject);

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
        console.log("📮 Testing SMTP connection...");
        await transporter.verify();
        console.log("📮 ✅ SMTP connection verified successfully");
    } catch (verifyError) {
        console.error("📮 ❌ SMTP connection failed:", verifyError.message);
        throw new Error(`SMTP connection failed: ${verifyError.message}`);
    }

    const mailOptions = {
        from: `"Top Gamers" <${process.env.EMAIL_USER}>`,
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
        const result = await transporter.sendMail(mailOptions);
        console.log("📮 ✅ Email sent successfully!");
        console.log("📮 Message ID:", result.messageId);
        console.log("📮 Response:", result.response);
        return result;
    } catch (error) {
        console.error("📮 ❌ Email sending failed:");
        console.error("📮 Error code:", error.code);
        console.error("📮 Error message:", error.message);
        console.error("📮 Full error:", error);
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
