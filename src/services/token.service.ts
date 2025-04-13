import { Identifier } from '../entities/common.types';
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
      tokenType: 'bearer',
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
    token_type: 'bearer',
    expires_in: expiresIn,
    refresh_token: refreshToken,
    scope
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