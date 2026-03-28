import { Request, Response } from 'express';
import { TokenRequest } from '../requests/token.request';
import { TokenErrorResponse } from '../responses/token.response';
import { validateClient } from '../services/client.service';
import { createAccessToken, refreshAccessToken } from '../services/token.service';
import { exchangeAuthorizationCode } from '../services/auth.service';

export const handleToken = async (req: Request, res: Response) => {
  try {
    const request = req.body as TokenRequest;

    if (!request.grant_type) {
      const error: TokenErrorResponse = {
        error: 'invalid_request',
        error_description: 'grant_type is required'
      };
      return res.status(400).json(error);
    }

    // Validate client
    if (!request.client_id) {
      const error: TokenErrorResponse = {
        error: 'invalid_request',
        error_description: 'client_id is required'
      };
      return res.status(400).json(error);
    }

    switch (request.grant_type) {
      case 'client_credentials': {
        if (!request.client_secret) {
          return res.status(400).json({
            error: 'invalid_request',
            error_description: 'client_secret is required'
          });
        }

        const isValid = await validateClient(request.client_id, request.client_secret);
        if (!isValid) {
          return res.status(401).json({
            error: 'invalid_client',
            error_description: 'Invalid client credentials'
          });
        }

        const token = await createAccessToken(
          request.client_id,
          undefined,
          request.scope
        );

        return res.json(token);
      }

      case 'authorization_code': {
        if (!request.code) {
          return res.status(400).json({
            error: 'invalid_request',
            error_description: 'code is required'
          });
        }

        const token = await exchangeAuthorizationCode(
          request.code,
          request.client_id,
          request.redirect_uri,
          request.code_verifier
        );

        return res.json(token);
      }

      case 'refresh_token': {
        if (!request.refresh_token) {
          return res.status(400).json({
            error: 'invalid_request',
            error_description: 'refresh_token is required'
          });
        }

        const token = await refreshAccessToken(
          request.refresh_token,
          request.client_id,
          request.scope
        );

        if (!token) {
          return res.status(400).json({
            error: 'invalid_grant',
            error_description: 'Invalid refresh token'
          });
        }

        return res.json(token);
      }

      case 'password':
        return res.status(501).json({
          error: 'unsupported_grant_type',
          error_description: 'The password grant type is not supported yet'
        });

      default:
        return res.status(400).json({
          error: 'unsupported_grant_type',
          error_description: 'The grant type is not supported'
        });
    }
  } catch (error: any) {
    console.error(error);
    return res.status(400).json({
      error: 'invalid_request',
      error_description: error.message || 'Invalid request'
    });
  }
}; 