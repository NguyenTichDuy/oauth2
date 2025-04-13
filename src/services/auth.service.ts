import { TokenResponse } from '../responses/token.response';
import { AuthorizeCodeResponse } from '../responses/authorize.response';
import { createAccessToken, validateToken } from './token.service';
import { validateClient } from './client.service';
import prisma from '../database/db.service';
import crypto from 'crypto';

// Store authorization codes temporarily (should use Redis in production)
const authCodes = new Map<string, {
  clientId: string,
  redirectUri?: string,
  userId?: string,
  scope?: string,
  codeChallenge?: string,
  codeChallengeMethod?: string,
  expiresAt: Date
}>();

export const generateAuthorizationCode = async (
  clientId: string,
  redirectUri?: string,
  userId?: string,
  scope?: string,
  codeChallenge?: string,
  codeChallengeMethod?: string
): Promise<AuthorizeCodeResponse> => {
  const code = crypto.randomBytes(24).toString('hex');
  
  // Store the code with a 10-minute expiration
  authCodes.set(code, {
    clientId,
    redirectUri,
    userId,
    scope,
    codeChallenge,
    codeChallengeMethod,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000)
  });
  
  return { code };
};

export const exchangeAuthorizationCode = async (
  code: string,
  clientId: string,
  redirectUri?: string,
  codeVerifier?: string
): Promise<TokenResponse> => {
  // Get the stored authorization code
  const storedCode = authCodes.get(code);
  
  if (!storedCode) {
    throw new Error('Invalid authorization code');
  }
  
  if (storedCode.expiresAt < new Date()) {
    authCodes.delete(code);
    throw new Error('Authorization code expired');
  }
  
  if (storedCode.clientId !== clientId) {
    throw new Error('Client ID mismatch');
  }
  
  if (storedCode.redirectUri && storedCode.redirectUri !== redirectUri) {
    throw new Error('Redirect URI mismatch');
  }
  
  // Validate PKCE if present
  if (storedCode.codeChallenge && !codeVerifier) {
    throw new Error('Code verifier is required');
  }
  
  if (storedCode.codeChallenge && codeVerifier) {
    let challenge: string;
    
    if (storedCode.codeChallengeMethod === 'S256') {
      challenge = crypto
        .createHash('sha256')
        .update(codeVerifier)
        .digest()
        .toString('base64url');
    } else {
      challenge = codeVerifier;
    }
    
    if (challenge !== storedCode.codeChallenge) {
      throw new Error('Code verifier is invalid');
    }
  }
  
  // Remove the used code
  authCodes.delete(code);
  
  // Generate tokens
  return createAccessToken(
    clientId,
    storedCode.userId,
    storedCode.scope
  );
}; 