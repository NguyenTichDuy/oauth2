import { Request, Response } from 'express';
import { validateAuthorizeRequest, getAuthorizeRequestErrors, AuthorizeRequest } from '../requests/authorize.request';
import { TokenErrorResponse } from '../responses/token.response';
import { generateAuthorizationCode } from '../services/auth.service';
import { getClient } from '../services/client.service';
import { findUserById } from '../services/user.service';
import fs from 'fs';
import path from 'path';

export const handleAuthorize = async (req: Request, res: Response) => {
  console.log('req.query', req.query);

  try {
    const request = req.query as unknown as AuthorizeRequest & { user_id?: string };

    if (!validateAuthorizeRequest(request)) {
      const errors = getAuthorizeRequestErrors(request);
      const error: TokenErrorResponse = {
        error: 'invalid_request',
        error_description: errors.length > 0 ? errors.join(', ') : 'Invalid authorization request'
      };
      return res.status(400).json(error);
    }

    // Validate client
    const client = await getClient(request.client_id);
    if (!client) {
      const error: TokenErrorResponse = {
        error: 'invalid_client',
        error_description: 'Client not found'
      };
      return res.status(400).json(error);
    }

    // Check redirect URI if provided
    if (request.redirect_uri) {
      const redirectUris = JSON.parse(client.redirectUris);
      if (!redirectUris.includes(request.redirect_uri)) {
        const error: TokenErrorResponse = {
          error: 'invalid_request',
          error_description: 'Invalid redirect URI'
        };
        return res.status(400).json(error);
      }
    }

    // Check if user is authenticated
    if (!request.user_id) {
      // User not authenticated - show login page
      return renderLoginPage(res, {
        client_id: request.client_id,
        redirect_uri: request.redirect_uri,
        state: request.state,
        scope: request.scope,
        response_type: request.response_type,
        code_challenge: request.code_challenge,
        code_challenge_method: request.code_challenge_method,
        client: {
          name: client.name,
          description: client.description,
        },
      });
    }

    // User is authenticated - validate user exists
    const user = await findUserById(request.user_id);
    if (!user) {
      return renderLoginPage(res, {
        client_id: request.client_id,
        redirect_uri: request.redirect_uri,
        state: request.state,
        scope: request.scope,
        response_type: request.response_type,
        code_challenge: request.code_challenge,
        code_challenge_method: request.code_challenge_method,
        client: {
          name: client.name,
          description: client.description,
        },
        error: 'User session expired. Please login again.',
      });
    }

    // Show consent page
    return renderConsentPage(res, {
      client_id: request.client_id,
      redirect_uri: request.redirect_uri,
      state: request.state,
      scope: request.scope,
      response_type: request.response_type,
      code_challenge: request.code_challenge,
      code_challenge_method: request.code_challenge_method,
      user_id: request.user_id,
      client: {
        name: client.name,
        description: client.description,
      },
      scopes: request.scope ? request.scope.split(' ').map(s => ({ name: s, description: s })) : [],
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'server_error',
      error_description: 'Internal server error'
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
  client?: { name: string; description?: string };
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

  // Replace client info
  if (params.client) {
    template = template.replace(
      /<% if \(typeof client !== 'undefined' && client\) { %>[\s\S]*?<% } %>/,
      `<div class="client-info">
        <strong>${params.client.name}</strong> is requesting access to your account.
      </div>`
    );
  } else {
    template = template.replace(/<% if \(typeof client !== 'undefined' && client\) { %>[\s\S]*?<% } %>/, '');
  }

  res.setHeader('Content-Type', 'text/html');
  res.send(template);
};

const renderConsentPage = (res: Response, params: {
  client_id: string;
  redirect_uri?: string;
  state?: string;
  scope?: string;
  response_type: string;
  code_challenge?: string;
  code_challenge_method?: string;
  user_id: string;
  client: { name: string; description?: string };
  scopes: { name: string; description: string }[];
  error?: string;
}) => {
  const templatePath = path.join(process.cwd(), 'src', 'views', 'consent.html');
  let template = fs.readFileSync(templatePath, 'utf8');

  // Replace template variables
  template = template.replace(/<%= client_id %>/g, params.client_id || '');
  template = template.replace(/<%= redirect_uri %>/g, params.redirect_uri || '');
  template = template.replace(/<%= state %>/g, params.state || '');
  template = template.replace(/<%= scope %>/g, params.scope || '');
  template = template.replace(/<%= response_type %>/g, params.response_type || '');
  template = template.replace(/<%= code_challenge %>/g, params.code_challenge || '');
  template = template.replace(/<%= code_challenge_method %>/g, params.code_challenge_method || '');
  template = template.replace(/<%= user_id %>/g, params.user_id || '');
  template = template.replace(/<%= error %>/g, params.error || '');

  // Replace client info
  template = template.replace(/<%= client\.name %>/g, params.client.name);
  template = template.replace(/<%= client\.description %>/g, params.client.description || '');

  // Replace scopes
  if (params.scopes && params.scopes.length > 0) {
    const scopeHtml = params.scopes.map(scope =>
      `<div class="permission-item">• ${scope.description || scope.name}</div>`
    ).join('');
    template = template.replace(
      /<% if \(typeof scopes !== 'undefined' && scopes && scopes\.length > 0\) { %>[\s\S]*?<% } else { %>[\s\S]*?<% } %>/,
      scopeHtml
    );
  } else {
    template = template.replace(
      /<% if \(typeof scopes !== 'undefined' && scopes && scopes\.length > 0\) { %>[\s\S]*?<% } else { %>[\s\S]*?<% } %>/,
      '<div class="permission-item">• Access your basic account information</div>'
    );
  }

  res.setHeader('Content-Type', 'text/html');
  res.send(template);
}; 