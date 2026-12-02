import { NextFunction, Request, Response } from 'express';
import { AppError } from '../models/app-error.js';

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code?: string }).code;
    if (code === '22P02') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    if (code === '23505') {
      return res.status(409).json({ error: 'Duplicate record' });
    }
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}