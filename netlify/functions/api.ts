import serverless from 'serverless-http';
import { createApiApp } from '../../server/app.ts';

const app = createApiApp({ normalizeNetlifyPaths: true });

export const handler = serverless(app, {
  binary: ['application/pdf'],
});
