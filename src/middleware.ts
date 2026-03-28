import { Request, Response, NextFunction } from 'express';
import { TokenErrorResponse } from './responses/token.response';

export const jsonMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.is('application/json') || req.is('application/x-www-form-urlencoded')) {
    next();
  } else {
    const error: TokenErrorResponse = {
      error: 'invalid_request',
      error_description: 'Content-Type must be application/json or application/x-www-form-urlencoded'
    };
    res.status(400).json(error);
  }
};

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  const errorResponse: TokenErrorResponse = {
    error: 'invalid_request',
    error_description: err.message
  };
  res.status(400).json(errorResponse);
}; 