import { Request, Response } from 'express';
import { z } from 'zod';
import { verifyPassword } from '../services/user.service';
import { validateClient } from '../services/client.service';
import fs from 'fs';
import path from 'path';

const loginRequestSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  client_id: z.string(),
  redirect_uri: z.string().optional(),
  state: z.string().optional(),
  scope: z.string().optional(),
  response_type: z.string(),
  code_challenge: z.string().optional(),
  code_challenge_method: z.string().optional(),
});

export const handleLogin = async (req: Request, res: Response) => {
  try {
    const data = loginRequestSchema.parse(req.body);

    // Verify user credentials
    const user = await verifyPassword(data.username, data.password);
    if (!user) {
      return renderLoginPage(res, {
        client_id: data.client_id,
        redirect_uri: data.redirect_uri,
        state: data.state,
        scope: data.scope,
        response_type: data.response_type,
        code_challenge: data.code_challenge,
        code_challenge_method: data.code_challenge_method,
        error: 'Invalid username or password',
      });
    }

    // Validate client
    const client = await validateClient(data.client_id);
    if (!client) {
      return renderLoginPage(res, {
        client_id: data.client_id,
        redirect_uri: data.redirect_uri,
        state: data.state,
        scope: data.scope,
        response_type: data.response_type,
        code_challenge: data.code_challenge,
        code_challenge_method: data.code_challenge_method,
        error: 'Invalid client',
      });
    }

    // Redirect to consent page with user_id
    const consentUrl = new URL('/auth/authorize', `${req.protocol}://${req.get('host')}`);
    consentUrl.searchParams.set('client_id', data.client_id);
    if (data.redirect_uri) consentUrl.searchParams.set('redirect_uri', data.redirect_uri);
    if (data.state) consentUrl.searchParams.set('state', data.state);
    if (data.scope) consentUrl.searchParams.set('scope', data.scope);
    consentUrl.searchParams.set('response_type', data.response_type);
    if (data.code_challenge) consentUrl.searchParams.set('code_challenge', data.code_challenge);
    if (data.code_challenge_method) consentUrl.searchParams.set('code_challenge_method', data.code_challenge_method);
    consentUrl.searchParams.set('user_id', user.id);

    res.redirect(consentUrl.toString());

  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({
      error: 'invalid_request',
      error_description: 'Invalid login request'
    });
  }
};

const renderLoginPage = (res: Response, params: {
  client_id: string;
  redirect_uri?: string;
  state?: string;
  scope?: string;
  response_type: string;
  code_challenge?: string;
  code_challenge_method?: string;
  error?: string;
  client?: any;
}) => {
  const templatePath = path.join(process.cwd(), 'src', 'views', 'login.html');
  let template = fs.readFileSync(templatePath, 'utf8');

  // Replace template variables
  template = template.replace(/<%= client_id %>/g, params.client_id || '');
  template = template.replace(/<%= redirect_uri %>/g, params.redirect_uri || '');
  template = template.replace(/<%= state %>/g, params.state || '');
  template = template.replace(/<%= scope %>/g, params.scope || '');
  template = template.replace(/<%= response_type %>/g, params.response_type || '');
  template = template.replace(/<%= code_challenge %>/g, params.code_challenge || '');
  template = template.replace(/<%= code_challenge_method %>/g, params.code_challenge_method || '');
  template = template.replace(/<%= error %>/g, params.error || '');

  // For now, we'll skip client info as it requires additional lookup
  template = template.replace(/<% if \(typeof client !== 'undefined' && client\) { %>[\s\S]*?<% } %>/g, '');

  res.setHeader('Content-Type', 'text/html');
  res.send(template);
};