import express from 'express';
import bodyParser from 'body-parser';
import { jsonMiddleware, errorHandler } from './middleware';
import { createRouter } from './routes';

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(jsonMiddleware);

// Routes
app.use(createRouter());

// Error handling
app.use(errorHandler);

// Export the app function for vite-plugin-node
export default (req: express.Request, res: express.Response) => {
  app(req, res);
};

// Also export the app for direct use
export { app }; 