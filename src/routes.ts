import { Router } from 'express';
import { handleAuthorize } from './handlers/authorize.handler';
import { handleToken } from './handlers/token.handler';

export const createRouter = (): Router => {
  const router = Router();

  router.get('/oauth2/authorize', handleAuthorize);
  router.post('/oauth2/token', handleToken);

  return router;
}; 