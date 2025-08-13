import nodemailer from 'nodemailer';
import twilio from 'twilio';
import logger from './logger.js';

// Email transporter (optional for development)
let emailTransporter = null;
try {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
} catch (error) {
  logger.warn('Email service not configured properly:', error.message);
}

// SMS client (optional for development)
let smsClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    smsClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
} catch (error) {
  logger.warn('SMS service not configured properly:', error.message);
}

const sendEmail = async (to, subject, html, text = '') => {
  try {
    if (!emailTransporter) {
      logger.warn('Email service not configured, skipping email send');
      return { success: false, error: 'Email service not configured' };
    }

    const mailOptions = {
      from: `"${process.env.SYSTEM_NAME}" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '')
    };

    const result = await emailTransporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${to}`, { messageId: result.messageId });
    return { success: true, messageId: result.messageId };
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error);
    return { success: false, error: error.message };
  }
};

const sendSMS = async (to, message) => {
  try {
    if (!smsClient) {
      logger.warn('SMS service not configured, skipping SMS send');
      return { success: false, error: 'SMS service not configured' };
    }

    const result = await smsClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    logger.info(`SMS sent successfully to ${to}`, { sid: result.sid });
    return { success: true, sid: result.sid };
  } catch (error) {
    logger.error(`Failed to send SMS to ${to}:`, error);
    return { success: false, error: error.message };
  }
};

const sendOTP = async (user, otpCode, type) => {
  const otpMessage = `Your ${process.env.SYSTEM_NAME} verification code is: ${otpCode}. This code expires in 5 minutes.`;
  
  const emailSubject = `Verification Code - ${process.env.SYSTEM_NAME}`;
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Verification Code</h2>
      <p>Hello ${user.first_name},</p>
      <p>Your verification code is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; margin: 20px 0;">
        ${otpCode}
      </div>
      <p>This code will expire in 5 minutes.</p>
      <p>If you didn't request this code, please ignore this email.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        ${process.env.SYSTEM_NAME}<br>
        This is an automated message, please do not reply.
      </p>
    </div>
  `;

  const results = await Promise.allSettled([
    sendEmail(user.email, emailSubject, emailHtml),
    sendSMS(user.phone, otpMessage)
  ]);

  return {
    email: results[0].status === 'fulfilled' ? results[0].value : { success: false, error: 'Failed to send' },
    sms: results[1].status === 'fulfilled' ? results[1].value : { success: false, error: 'Failed to send' }
  };
};

const sendCaseNotification = async (user, caseInfo, type) => {
  let subject, message;

  switch (type) {
    case 'case_filed':
      subject = `Case Filed Successfully - ${caseInfo.case_number}`;
      message = `Your case "${caseInfo.title}" has been filed successfully. Case Number: ${caseInfo.case_number}`;
      break;
    case 'hearing_scheduled':
      subject = `Hearing Scheduled - ${caseInfo.case_number}`;
      message = `A hearing has been scheduled for your case "${caseInfo.title}" on ${caseInfo.hearing_date}`;
      break;
    case 'verdict_published':
      subject = `Verdict Published - ${caseInfo.case_number}`;
      message = `The verdict for your case "${caseInfo.title}" has been published. Please check your portal.`;
      break;
    default:
      subject = `Case Update - ${caseInfo.case_number}`;
      message = `There has been an update to your case "${caseInfo.title}". Please check your portal.`;
  }

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>${subject}</h2>
      <p>Hello ${user.first_name},</p>
      <p>${message}</p>
      <div style="background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-left: 4px solid #007bff;">
        <strong>Case Details:</strong><br>
        Case Number: ${caseInfo.case_number}<br>
        Title: ${caseInfo.title}<br>
        Status: ${caseInfo.status}
      </div>
      <p>Please log in to your portal for more details.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        ${process.env.SYSTEM_NAME}<br>
        This is an automated message, please do not reply.
      </p>
    </div>
  `;

  return await Promise.allSettled([
    sendEmail(user.email, subject, emailHtml),
    sendSMS(user.phone, message)
  ]);
};

export {
  sendEmail,
  sendSMS,
  sendOTP,
  sendCaseNotification
};