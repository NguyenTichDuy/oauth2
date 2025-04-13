import { Identifier } from './common.types';

export interface OAuthUser {
  id: Identifier;
  username: string;
  email?: string;
  scope?: string[];
  [key: string]: any;  // Allow additional custom properties
}

export interface OAuthUserCredentials {
  username: string;
  password: string;
}

export interface OAuthUserProfile extends OAuthUser {
  firstName?: string;
  lastName?: string;
  picture?: string;
  locale?: string;
}
