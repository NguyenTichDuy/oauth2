import { Router } from 'express';
import { handleAuthorize } from './handlers/authorize.handler';
import { handleToken } from './handlers/token.handler';

export const createRouter = (): Router => {
  const router = Router();

  router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  router.get('/auth/authorize', handleAuthorize);
  router.post('/auth/token', handleToken);

  return router;
}; 