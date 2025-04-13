export interface AuthorizeCodeResponse {
  code: string;
  state?: string;
}

export interface AuthorizeTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
  state?: string;
} 