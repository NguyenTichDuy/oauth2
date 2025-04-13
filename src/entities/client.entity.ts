import { Identifier } from './common.types';

export type GrantType = 'authorization_code' | 'client_credentials' | 'password' | 'refresh_token';

export interface OAuthClient {
  id: Identifier;
  clientId: string;
  clientSecret: string;
  name: string;
  description?: string;
  grants: GrantType[];
  redirectUris: string[];
  scope?: string[];
  trusted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateClientDTO {
  name: string;
  description?: string;
  grants: GrantType[];
  redirectUris: string[];
  scope?: string[];
  trusted?: boolean;
}

export interface ClientCredentials {
  client_id: string;
  client_secret: string;
} 