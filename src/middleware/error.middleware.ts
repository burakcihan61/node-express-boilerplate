import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';
import { ZodError } from 'zod';
import { env } from '../config/env';

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.error(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: req.t(err.message) || err.message, // Try to translate if key exists
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'fail',
      message: req.t('common.validation_error'),
      errors: err.errors,
    });
  }

  // Handle SyntaxError for invalid JSON
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      status: 'fail',
      message: 'Invalid JSON payload',
    });
  }

  return res.status(500).json({
    status: 'error',
    message: env.NODE_ENV === 'production' ? req.t('common.internal_server_error') : err.message,
  });
};
