import { createApp } from './app';

const app = createApp({ port: 3000 });

// Export app instance
export default app;

// Allow direct execution
if (require.main === module) {
  app.then(server => server.start());
}
