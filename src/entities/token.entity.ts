import { Identifier } from './common.types';

export type TokenType = 'bearer' | 'jwt';

export interface OAuthToken {
  id: Identifier;
  accessToken: string;
  tokenType: TokenType;
  expiresIn: number;
  refreshToken?: string;
  scope?: string[];
  userId?: Identifier;
  clientId: Identifier;
  createdAt: Date;
  expiresAt: Date;
}

export interface OAuthRefreshToken {
  id: Identifier;
  token: string;
  userId?: Identifier;
  clientId: Identifier;
  scope?: string[];
  createdAt: Date;
  expiresAt: Date;
}
