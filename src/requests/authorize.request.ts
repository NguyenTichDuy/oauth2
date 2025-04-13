export interface AuthorizeRequest {
  response_type: 'code' | 'token';
  client_id: string;
  redirect_uri?: string;
  scope?: string;
  state?: string;
  code_challenge?: string;
  code_challenge_method?: 'plain' | 'S256';
} 

export function validateAuthorizeRequest(request: AuthorizeRequest): boolean {
  // Check required fields
  if (!request.response_type || !request.client_id) {
    return false;
  }

  // Validate response_type
  if (request.response_type !== 'code' && request.response_type !== 'token') {
    return false;
  }

  // Validate code challenge if provided
  if (request.code_challenge) {
    if (!request.code_challenge_method) {
      return false;
    }
    if (request.code_challenge_method !== 'plain' && request.code_challenge_method !== 'S256') {
      return false;
    }
  }

  return true;
}
