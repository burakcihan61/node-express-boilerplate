import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '@/utils/AppError';

const prisma = new PrismaClient();

/**
 * Middleware to check if user's email is verified
 * Use this middleware on routes that require email verification
 */
export const requireEmailVerification = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user || !req.user.id) {
      return next(new AppError('auth.unauthorized', 401));
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { emailVerified: true },
    });

    if (!user) {
      return next(new AppError('auth.user_not_found', 404));
    }

    if (!user.emailVerified) {
      return next(new AppError('auth.email_not_verified', 403));
    }

    next();
  } catch (error) {
    next(error);
  }
};
