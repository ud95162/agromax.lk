// lib/mailTemplates/welcomeEmail.js


import {sendEmail} from "@/lib/mailer.js";

export const sendWelcomeEmail = async (to, name) => {
    console.log("📧 sendWelcomeEmail called with:", { to, name });

    try {
        await sendEmail({
            to,
            subject: "Welcome to Our App!",
            html: `<p>Hi ${name},</p>
                   <p>Thanks for registering! We're glad to have you 🎉</p>
                   <p>- The Team</p>`,
        });
        console.log("📧 Welcome email sent successfully!");
    } catch (error) {
        console.error("📧 Welcome email failed:", error);
        throw error;
    }
};