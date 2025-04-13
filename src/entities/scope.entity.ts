import { Identifier } from './common.types';

export interface OAuthScope {
  id: Identifier;
  name: string;
  description: string;
  isDefault?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Common OAuth2 scope formats
export type ScopeString = string; // e.g. "read:users write:posts"
export type ScopeArray = string[]; // e.g. ["read:users", "write:posts"]

// Utility type for scope validation
export type ValidScope = {
  [key: string]: {
    description: string;
    isDefault?: boolean;
  };
}; 