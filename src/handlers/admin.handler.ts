import { Request, Response } from 'express';
import { z } from 'zod';
import { createClient } from '../services/client.service';
import { createUser } from '../services/user.service';

const createClientRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  redirectUris: z.array(z.string().url()).min(1),
  grants: z.array(z.string()).default(['authorization_code']),
  scope: z.array(z.string()).optional(),
  trusted: z.boolean().default(false),
});

const createUserRequestSchema = z.object({
  username: z.string().min(1),
  email: z.string().email().optional(),
  password: z.string().min(6),
  scope: z.array(z.string()).optional(),
});

export const handleCreateClient = async (req: Request, res: Response) => {
  try {
    const data = createClientRequestSchema.parse(req.body);

    const client = await createClient({
      name: data.name,
      description: data.description,
      redirectUris: data.redirectUris,
      grants: data.grants,
      scope: data.scope,
      trusted: data.trusted,
    });

    res.status(201).json({
      client_id: client.clientId,
      client_secret: client.clientSecret,
      name: client.name,
      description: client.description,
      redirect_uris: client.redirectUris,
      grants: client.grants,
      scope: client.scope,
      trusted: client.trusted,
    });

  } catch (error) {
    console.error('Create client error:', error);
    res.status(400).json({
      error: 'invalid_request',
      error_description: 'Invalid client creation request'
    });
  }
};

export const handleCreateUser = async (req: Request, res: Response) => {
  try {
    const data = createUserRequestSchema.parse(req.body);

    const user = await createUser({
      username: data.username,
      email: data.email,
      password: data.password,
      scope: data.scope,
    });

    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      scope: user.scope,
      created_at: user.createdAt,
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(400).json({
      error: 'invalid_request',
      error_description: 'Invalid user creation request'
    });
  }
};