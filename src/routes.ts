import { Router } from 'express';
import { handleAuthorize } from './handlers/authorize.handler';
import { handleToken } from './handlers/token.handler';
import { handleLogin } from './handlers/login.handler';
import { handleConsent } from './handlers/consent.handler';
import { handleCreateClient, handleCreateUser } from './handlers/admin.handler';

export const createRouter = (): Router => {
  const router = Router();

  router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // OAuth2 endpoints
  router.get('/auth/authorize', handleAuthorize);
  router.post('/auth/login', handleLogin);
  router.post('/auth/consent', handleConsent);
  router.post('/auth/token', handleToken);

  // Admin endpoints
  router.post('/admin/clients', handleCreateClient);
  router.post('/admin/users', handleCreateUser);

  return router;
}; 