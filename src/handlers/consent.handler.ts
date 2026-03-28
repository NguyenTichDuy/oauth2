import { Request, Response } from 'express';
import { z } from 'zod';
import { generateAuthorizationCode } from '../services/auth.service';
import { validateClient } from '../services/client.service';
import { findUserById } from '../services/user.service';
import fs from 'fs';
import path from 'path';

const consentRequestSchema = z.object({
  action: z.enum(['approve', 'deny']),
  client_id: z.string(),
  redirect_uri: z.string().optional(),
  state: z.string().optional(),
  scope: z.string().optional(),
  response_type: z.string(),
  code_challenge: z.string().optional(),
  code_challenge_method: z.string().optional(),
  user_id: z.string(),
});

export const handleConsent = async (req: Request, res: Response) => {
  try {
    const data = consentRequestSchema.parse(req.body);

    // Validate client
    const client = await validateClient(data.client_id);
    if (!client) {
      return res.status(400).json({
        error: 'invalid_client',
        error_description: 'Invalid client'
      });
    }

    // Validate user
    const user = await findUserById(data.user_id);
    if (!user) {
      return res.status(400).json({
        error: 'invalid_request',
        error_description: 'Invalid user'
      });
    }

    if (data.action === 'deny') {
      // User denied consent
      const redirectUrl = new URL(data.redirect_uri || client.redirectUris[0]);
      redirectUrl.searchParams.set('error', 'access_denied');
      if (data.state) redirectUrl.searchParams.set('state', data.state);
      return res.redirect(redirectUrl.toString());
    }

    // User approved - generate authorization code
    const authResponse = await generateAuthorizationCode(
      data.client_id,
      data.redirect_uri,
      data.user_id,
      data.scope,
      data.code_challenge,
      data.code_challenge_method
    );

    // Redirect back to client with authorization code
    const redirectUrl = new URL(data.redirect_uri || client.redirectUris[0]);
    redirectUrl.searchParams.set('code', authResponse.code);
    if (data.state) redirectUrl.searchParams.set('state', data.state);

    res.redirect(redirectUrl.toString());

  } catch (error) {
    console.error('Consent error:', error);
    res.status(400).json({
      error: 'invalid_request',
      error_description: 'Invalid consent request'
    });
  }
};