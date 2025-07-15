// pages/api/send-inquiry.js or app/api/send-inquiry/route.js

import { sendEmail } from "@/lib/mailer";

export async function POST(request) {
    try {
        const { fullName, email, subject, contactNumber, message, pumpName } = await request.json();

        // Validate required fields
        if (!fullName || !email || !subject || !contactNumber || !message) {
            return Response.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return Response.json(
                { error: 'Invalid email format' },
                { status: 400 }
            );
        }

        console.log('📧 Processing inquiry:', { fullName, email, subject, contactNumber, pumpName });

        // Email template for admin
        const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">New Inquiry</h1>
                </div>
                
                <div style="padding: 20px; background-color: #f9f9f9;">
                    <h2 style="color: #049047; margin-bottom: 20px;">Inquiry Details</h2>
                    
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Product:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${pumpName || 'Special Purpose Pump'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Full Name:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${fullName}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Email:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Contact Number:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${contactNumber}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Subject:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${subject}</td>
                        </tr>
                    </table>
                    
                    <div style="margin-top: 20px;">
                        <h3 style="color: #049047; margin-bottom: 10px;">Message:</h3>
                        <div style="background-color: white; padding: 15px; border: 1px solid #ddd; border-radius: 4px; line-height: 1.6;">
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    
                    <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 4px; border-left: 4px solid #049047;">
                        <p style="margin: 0; font-size: 14px; color: #666;">
                            <strong>Note:</strong> Please respond to this inquiry promptly. Customer contact details are provided above.
                        </p>
                    </div>
                </div>
                
                <div style="background-color: #f0f0f0; padding: 15px; border-radius: 0 0 8px 8px; text-align: center; font-size: 12px; color: #666;">
                    <p style="margin: 0;">This email was sent from your website's inquiry form</p>
                    <p style="margin: 5px 0 0 0;">Timestamp: ${new Date().toLocaleString()}</p>
                </div>
            </div>
        `;

        // Send email to admin first
        console.log('📧 Sending admin email...');
        try {
            const adminEmailResult = await sendEmail({
                to: process.env.ADMIN_EMAIL,
                subject: `${pumpName || 'Product'} Inquiry: ${subject}`,
                html: htmlContent
            });
            console.log('✅ Admin email sent successfully:', adminEmailResult.messageId);
        } catch (adminEmailError) {
            console.error('❌ Failed to send admin email:', adminEmailError);
            throw new Error(`Failed to send admin email: ${adminEmailError.message}`);
        }

        // Send confirmation email to customer
        const customerConfirmationHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">Thank You for Your Inquiry!</h1>
                </div>
                
                <div style="padding: 20px;">
                    <p style="font-size: 16px; line-height: 1.6;">Dear ${fullName},</p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Thank you for your interest in our ${pumpName || 'Special Purpose Pump'}. We have received your inquiry and our team will review your requirements.
                    </p>
                    
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin: 20px 0;">
                        <h3 style="color: #049047; margin-top: 0;">Your Inquiry Summary:</h3>
                        <p><strong>Subject:</strong> ${subject}</p>
                        <p><strong>Contact Number:</strong> ${contactNumber}</p>
                        <p style="margin-bottom: 0;"><strong>Message:</strong> ${message}</p>
                    </div>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Our technical team will contact you within 24-48 hours with the best solution tailored to your requirements.
                    </p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        If you have any urgent questions, please feel free to contact us directly.
                    </p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Best regards,<br>
                        <strong>Agromax Team</strong>
                    </p>
                </div>
                
                <div style="background-color: #f0f0f0; padding: 15px; border-radius: 0 0 8px 8px; text-align: center; font-size: 12px; color: #666;">
                    <p style="margin: 0;">This is an automated confirmation email</p>
                    <p style="margin: 5px 0 0 0;">Timestamp: ${new Date().toLocaleString()}</p>
                </div>
            </div>
        `;

        console.log('📧 Sending customer confirmation email to:', email);
        try {
            const customerEmailResult = await sendEmail({
                to: email,
                subject: 'Inquiry Confirmation - We\'ll be in touch soon!',
                html: customerConfirmationHtml
            });
            console.log('✅ Customer email sent successfully:', customerEmailResult.messageId);
        } catch (customerEmailError) {
            console.error('❌ Failed to send customer email:', customerEmailError);
            // Don't throw here - we still want to return success if admin email worked
            // but log the error for debugging
        }

        return Response.json(
            {
                success: true,
                message: 'Inquiry sent successfully'
            },
            { status: 200 }
        );

    } catch (error) {
        console.error('❌ Error in inquiry process:', error);
        return Response.json(
            {
                error: 'Failed to send inquiry',
                details: error.message
            },
            { status: 500 }
        );
    }
}

// For Pages Router (if you're not using App Router)
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { fullName, email, subject, contactNumber, message, pumpName } = req.body;

        // Validate required fields
        if (!fullName || !email || !subject || !contactNumber || !message) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        console.log('📧 Processing inquiry:', { fullName, email, subject, contactNumber, pumpName });

        // Admin email template
        const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">New Inquiry</h1>
                </div>
                
                <div style="padding: 20px; background-color: #f9f9f9;">
                    <h2 style="color: #049047; margin-bottom: 20px;">Inquiry Details</h2>
                    
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Product:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${pumpName || 'Special Purpose Pump'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Full Name:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${fullName}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Email:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Contact Number:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${contactNumber}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Subject:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${subject}</td>
                        </tr>
                    </table>
                    
                    <div style="margin-top: 20px;">
                        <h3 style="color: #049047; margin-bottom: 10px;">Message:</h3>
                        <div style="background-color: white; padding: 15px; border: 1px solid #ddd; border-radius: 4px; line-height: 1.6;">
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Send admin email
        console.log('📧 Sending admin email...');
        try {
            const adminEmailResult = await sendEmail({
                to: process.env.ADMIN_EMAIL,
                subject: `${pumpName || 'Product'} Inquiry: ${subject}`,
                html: htmlContent
            });
            console.log('✅ Admin email sent successfully:', adminEmailResult.messageId);
        } catch (adminEmailError) {
            console.error('❌ Failed to send admin email:', adminEmailError);
            throw new Error(`Failed to send admin email: ${adminEmailError.message}`);
        }

        // Customer confirmation email
        const customerConfirmationHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">Thank You for Your Inquiry!</h1>
                </div>
                
                <div style="padding: 20px;">
                    <p style="font-size: 16px; line-height: 1.6;">Dear ${fullName},</p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Thank you for your interest in our ${pumpName || 'Special Purpose Pump'}. We have received your inquiry and our team will review your requirements.
                    </p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Our technical team will contact you within 24-48 hours with the best solution tailored to your requirements.
                    </p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Best regards,<br>
                        <strong>Agromax Team</strong>
                    </p>
                </div>
            </div>
        `;

        console.log('📧 Sending customer confirmation email to:', email);
        try {
            const customerEmailResult = await sendEmail({
                to: email,
                subject: 'Inquiry Confirmation - We\'ll be in touch soon!',
                html: customerConfirmationHtml
            });
            console.log('✅ Customer email sent successfully:', customerEmailResult.messageId);
        } catch (customerEmailError) {
            console.error('❌ Failed to send customer email:', customerEmailError);
            // Don't throw here - we still want to return success if admin email worked
        }

        res.status(200).json({
            success: true,
            message: 'Inquiry sent successfully'
        });

    } catch (error) {
        console.error('❌ Error in inquiry process:', error);
        res.status(500).json({
            error: 'Failed to send inquiry',
            details: error.message
        });
    }
}