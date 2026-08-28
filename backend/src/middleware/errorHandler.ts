import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/index.js';

export function errorHandler(err: Error, _req: Request, res: Response<ApiResponse>, _next: NextFunction) {
  console.error('[ERROR]', err.message);
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: err.message || 'An unexpected error occurred' }
  });
}

export function notFoundHandler(_req: Request, res: Response<ApiResponse>) {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Endpoint not found' }
  });
}
