export type GrantType = 'authorization_code' | 'client_credentials' | 'password' | 'refresh_token';

export interface TokenRequest {
  grant_type: GrantType;
  client_id: string;
  client_secret?: string;
  code?: string;
  redirect_uri?: string;
  username?: string;
  password?: string;
  refresh_token?: string;
  scope?: string;
  code_verifier?: string;
} 