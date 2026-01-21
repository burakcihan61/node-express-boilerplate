import nodemailer from 'nodemailer';
import { env } from '@/config/env';
import logger from '@/utils/logger';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT, 10),
  secure: env.NODE_ENV === 'production', // true for 465, false for other ports
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Send an email
 * @param to Recipient email address
 * @param subject Subject of the email
 * @param html HTML content of the email
 */
export const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      html,
    });

    logger.info(`Email sent: ${info.messageId}`);

    // Preview only available when sending through an Ethereal account
    if (env.NODE_ENV !== 'production' && nodemailer.getTestMessageUrl(info)) {
      logger.info(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    logger.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Send a welcome email to a new user
 * @param to Recipient email address
 * @param name User's name
 */
export const sendWelcomeEmail = async (to: string, name: string): Promise<void> => {
  const subject = 'Welcome to Node Express RESTful API!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #333;">Welcome, ${name}!</h1>
      <p>We are thrilled to have you on board.</p>
      <p>Feel free to explore our API documentation.</p>
      <br/>
      <p>Best regards,</p>
      <p><strong>The Team</strong></p>
    </div>
  `;
  await sendEmail(to, subject, html);
};

/**
 * Send email verification email
 * @param to Recipient email address
 * @param name User's name
 * @param verificationToken Verification token
 */
export const sendVerificationEmail = async (
  to: string,
  name: string,
  verificationToken: string,
): Promise<void> => {
  const verificationUrl = `${env.FRONTEND_URL || 'http://localhost:3000'}/api/auth/verify-email?token=${verificationToken}`;
  const subject = 'Verify Your Email Address';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #333;">Email Verification</h1>
      <p>Hi ${name},</p>
      <p>Thank you for registering! Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" 
           style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Verify Email
        </a>
      </div>
      <p>Or copy and paste this link in your browser:</p>
      <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        If you didn't create an account, you can safely ignore this email.
      </p>
      <br/>
      <p>Best regards,</p>
      <p><strong>The Team</strong></p>
    </div>
  `;
  await sendEmail(to, subject, html);
};

/**
 * Send password reset email
 * @param to Recipient email address
 * @param name User's name
 * @param resetToken Password reset token
 */
export const sendPasswordResetEmail = async (
  to: string,
  name: string,
  resetToken: string,
): Promise<void> => {
  const resetUrl = `${env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  const subject = 'Password Reset Request';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #333;">Password Reset</h1>
      <p>Hi ${name},</p>
      <p>You requested to reset your password. Click the button below to reset it:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" 
           style="background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Reset Password
        </a>
      </div>
      <p>Or copy and paste this link in your browser:</p>
      <p style="color: #666; word-break: break-all;">${resetUrl}</p>
      <p style="color: #e74c3c; margin-top: 20px;">
        <strong>This link will expire in 1 hour.</strong>
      </p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.
      </p>
      <br/>
      <p>Best regards,</p>
      <p><strong>The Team</strong></p>
    </div>
  `;
  await sendEmail(to, subject, html);
};

/**
 * Send password reset confirmation email
 * @param to Recipient email address
 * @param name User's name
 */
export const sendPasswordResetConfirmation = async (
  to: string,
  name: string,
): Promise<void> => {
  const subject = 'Password Reset Successful';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #333;">Password Changed Successfully</h1>
      <p>Hi ${name},</p>
      <p>Your password has been successfully reset.</p>
      <p>If you did not make this change, please contact our support team immediately.</p>
      <br/>
      <p>Best regards,</p>
      <p><strong>The Team</strong></p>
    </div>
  `;
  await sendEmail(to, subject, html);
};

export default {
  sendEmail,
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
};
