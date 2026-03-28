import { TokenResponse } from '../responses/token.response';
import crypto from 'crypto';
import prisma from '../database/db.service';

export const generateToken = (length: number = 32): string => 
  crypto.randomBytes(length).toString('hex');

export const createAccessToken = async (
  clientId: string,
  userId?: string,
  scope?: string,
  expiresIn: number = 3600
): Promise<TokenResponse> => {
  const accessToken = generateToken();
  const refreshToken = generateToken();
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  
  await prisma.token.create({
    data: {
      id: crypto.randomUUID(),
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      refreshToken,
      scope,
      userId,
      clientId,
      expiresAt
    }
  });

  return {
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: expiresIn,
    refresh_token: refreshToken,
    scope
  };
};

export const refreshAccessToken = async (
  refreshToken: string,
  clientId: string,
  scope?: string
): Promise<TokenResponse | null> => {
  // Find the token by refresh token
  const existingToken = await prisma.token.findFirst({
    where: {
      refreshToken,
      clientId
    }
  });

  if (!existingToken) {
    return null;
  }

  // Generate new tokens
  const newAccessToken = generateToken();
  const newRefreshToken = generateToken();
  const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour

  // Update the existing token record
  await prisma.token.update({
    where: { id: existingToken.id },
    data: {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresAt,
      expiresIn: 3600
    }
  });

  return {
    access_token: newAccessToken,
    token_type: 'Bearer',
    expires_in: 3600,
    refresh_token: newRefreshToken,
    scope: existingToken.scope || undefined
  };
};

export const validateToken = async (accessToken: string): Promise<boolean> => {
  const token = await prisma.token.findUnique({
    where: { accessToken }
  });
  
  if (!token || token.expiresAt < new Date()) {
    return false;
  }
  
  return true;
}; 