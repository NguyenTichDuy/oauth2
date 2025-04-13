import express from 'express';
import bodyParser from 'body-parser';
import { createServer as createViteServer } from 'vite';
import { jsonMiddleware, errorHandler } from './middleware';
import { createRouter } from './routes';

export interface ServerConfig {
  port: number;
}

export const createApp = async (config: ServerConfig) => {
  const app = express();

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom'
  });

  // Middleware
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(jsonMiddleware);

  app.use(vite.middlewares)

  // Routes
  app.use(createRouter());

  // Error handling
  app.use(errorHandler);

  return {
    start: () => {
      app.listen(config.port, () => {
        console.log(`OAuth2 server listening on port ${config.port}`);
      });
    },
    getApp: () => app
  };
}; 