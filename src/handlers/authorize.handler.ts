import { Request, Response } from 'express';
import { validateAuthorizeRequest, getAuthorizeRequestErrors, AuthorizeRequest } from '../requests/authorize.request';
import { TokenErrorResponse } from '../responses/token.response';
import { generateAuthorizationCode } from '../services/auth.service';
import { getClient } from '../services/client.service';

export const handleAuthorize = async (req: Request, res: Response) => {
  console.log('req.query', req.query);
  
  try {
    const request = req.query as unknown as AuthorizeRequest;
    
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
    
    // Generate authorization code
    // TODO: In a real implementation, we would render a login page here
    // For now, we'll just generate a code
    if (request.response_type === 'code') {
      const result = await generateAuthorizationCode(
        request.client_id,
        request.redirect_uri,
        undefined, // No user ID yet (would come from authentication)
        request.scope,
        request.code_challenge,
        request.code_challenge_method
      );
      
      // Redirect to client with code
      const redirectUrl = new URL(request.redirect_uri || client.redirectUris[0]);
      redirectUrl.searchParams.append('code', result.code);
      if (request.state) {
        redirectUrl.searchParams.append('state', request.state);
      }
      
      return res.redirect(redirectUrl.toString());
    } else {
      // Implicit flow not implemented yet
      return res.status(501).json({ 
        error: 'unsupported_response_type',
        error_description: 'Implicit flow not implemented' 
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'server_error',
      error_description: 'Internal server error'
    });
  }
}; 