export interface OAuthConfig {
  accessTokenLifetime: number;
  refreshTokenLifetime: number;
  authorizationCodeLifetime: number;
  allowedGrantTypes: string[];
}

export const oauthConfig: OAuthConfig = {
  accessTokenLifetime: 3600, // 1 hour
  refreshTokenLifetime: 2592000, // 30 days
  authorizationCodeLifetime: 600, // 10 minutes
  allowedGrantTypes: ['authorization_code', 'client_credentials', 'refresh_token'],
};

export interface ServerConfig {
  port: number;
  host: string;
  secure: boolean;
}

export const serverConfig: ServerConfig = {
  port: Number(process.env.PORT) || 3000,
  host: process.env.HOST || 'localhost',
  secure: process.env.SECURE === 'true',
}; 