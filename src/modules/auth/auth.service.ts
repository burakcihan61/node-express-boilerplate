import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { PrismaClient, User } from '@prisma/client';
import { AppError } from '@/utils/AppError';
import {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ResendVerificationInput,
} from './auth.schema';
import { env } from '@/config/env';
import {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
} from '@/services/email.service';
import logger from '@/utils/logger';

const prisma = new PrismaClient();

/**
 * Generate a random verification token
 */
const generateToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Register a new user
 */
export const register = async (
  input: RegisterInput,
): Promise<{ user: Partial<User>; token: string }> => {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw new AppError('auth.email_in_use', 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);
  const verificationToken = generateToken();

  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: hashedPassword,
      name: input.name,
      verificationToken,
    },
  });

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET as string, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  // Exclude password from return
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _password, ...userWithoutPassword } = user;

  // Send verification email asynchronously
  sendVerificationEmail(user.email, user.name || 'User', verificationToken).catch((err) => {
    logger.error(`Failed to send verification email to ${user.email}:`, err);
  });

  return { user: userWithoutPassword, token };
};

/**
 * Login user
 */
export const login = async (input: LoginInput): Promise<{ user: Partial<User>; token: string }> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new AppError('auth.invalid_credentials', 401);
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET as string, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  const { password: _password, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, token };
};

/**
 * Verify user email
 */
export const verifyEmail = async (input: VerifyEmailInput): Promise<{ user: Partial<User> }> => {
  const user = await prisma.user.findFirst({
    where: { verificationToken: input.token },
  });

  if (!user) {
    throw new AppError('auth.invalid_token', 400);
  }

  if (user.emailVerified) {
    throw new AppError('auth.already_verified', 400);
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      verificationToken: null,
    },
  });

  // Send welcome email after verification
  sendWelcomeEmail(updatedUser.email, updatedUser.name || 'User').catch((err) => {
    logger.error(`Failed to send welcome email to ${updatedUser.email}:`, err);
  });

  const { password: _password, ...userWithoutPassword } = updatedUser;

  return { user: userWithoutPassword };
};

/**
 * Resend verification email
 */
export const resendVerification = async (
  input: ResendVerificationInput,
): Promise<{ message: string }> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    // Don't reveal if user exists or not for security
    return { message: 'If the email exists, a verification email has been sent.' };
  }

  if (user.emailVerified) {
    throw new AppError('auth.already_verified', 400);
  }

  const verificationToken = generateToken();

  await prisma.user.update({
    where: { id: user.id },
    data: { verificationToken },
  });

  // Send verification email
  sendVerificationEmail(user.email, user.name || 'User', verificationToken).catch((err) => {
    logger.error(`Failed to send verification email to ${user.email}:`, err);
  });

  return { message: 'Verification email sent successfully.' };
};

/**
 * Request password reset
 */
export const forgotPassword = async (
  input: ForgotPasswordInput,
): Promise<{ message: string }> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    // Don't reveal if user exists or not for security
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  const resetToken = generateToken();
  const resetExpires = new Date(Date.now() + 3600000); // 1 hour from now

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpires,
    },
  });

  // Send password reset email
  sendPasswordResetEmail(user.email, user.name || 'User', resetToken).catch((err) => {
    logger.error(`Failed to send password reset email to ${user.email}:`, err);
  });

  return { message: 'Password reset email sent successfully.' };
};

/**
 * Reset password with token
 */
export const resetPassword = async (input: ResetPasswordInput): Promise<{ message: string }> => {
  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: input.token,
      resetPasswordExpires: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw new AppError('auth.invalid_or_expired_token', 400);
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });

  // Send confirmation email
  sendPasswordResetConfirmation(user.email, user.name || 'User').catch((err) => {
    logger.error(`Failed to send password reset confirmation to ${user.email}:`, err);
  });

  return { message: 'Password reset successfully.' };
};
