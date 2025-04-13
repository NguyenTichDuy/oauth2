import { z } from 'zod';

// Define the schema with Zod
export const AuthorizeRequestSchema = z.object({
  response_type: z.enum(['code', 'token']),
  client_id: z.string().min(1),
  redirect_uri: z.string().url().optional(),
  scope: z.string().optional(),
  state: z.string().optional(),
  code_challenge: z.string().optional(),
  code_challenge_method: z.enum(['plain', 'S256']).optional(),
}).refine(data => {
  // If code_challenge is provided, code_challenge_method is required
  return !(data.code_challenge && !data.code_challenge_method);
}, {
  message: "code_challenge_method is required when code_challenge is provided",
  path: ["code_challenge_method"]
});

// Type inferred from the schema
export type AuthorizeRequest = z.infer<typeof AuthorizeRequestSchema>;

// Validation function
export function validateAuthorizeRequest(request: unknown): boolean {
  const result = AuthorizeRequestSchema.safeParse(request);
  return result.success;
}

// Get validation errors (useful for error messages)
export function getAuthorizeRequestErrors(request: unknown): string[] {
  const result = AuthorizeRequestSchema.safeParse(request);
  if (result.success) return [];
  return result.error.errors.map(error => `${error.path.join('.')}: ${error.message}`);
}
