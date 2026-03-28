import prisma from '../database/db.service';
import crypto from 'crypto';

export interface CreateClientData {
  name: string;
  description?: string;
  redirectUris: string[];
  grants?: string[];
  scope?: string[];
  trusted?: boolean;
}

export const getClient = async (clientId: string) => {
  const client = await prisma.client.findUnique({
    where: { clientId }
  });

  if (!client) return null;

  return {
    ...client,
    redirectUris: JSON.parse(client.redirectUris),
    grants: JSON.parse(client.grants),
    scope: client.scope ? JSON.parse(client.scope) : undefined,
  };
};

export const validateClient = async (clientId: string, clientSecret?: string) => {
  const client = await prisma.client.findUnique({
    where: { clientId }
  });

  if (!client) return false;

  if (clientSecret && client.clientSecret !== clientSecret) {
    return false;
  }

  return {
    ...client,
    redirectUris: JSON.parse(client.redirectUris),
    grants: JSON.parse(client.grants),
    scope: client.scope ? JSON.parse(client.scope) : undefined,
  };
};

export const createClient = async (data: CreateClientData) => {
  const clientId = generateClientId();
  const clientSecret = generateClientSecret();

  const client = await prisma.client.create({
    data: {
      id: crypto.randomUUID(),
      clientId,
      clientSecret,
      name: data.name,
      description: data.description,
      redirectUris: JSON.stringify(data.redirectUris),
      grants: JSON.stringify(data.grants || ['authorization_code', 'client_credentials', 'refresh_token']),
      scope: data.scope ? JSON.stringify(data.scope) : null,
      trusted: data.trusted || false
    }
  });

  return {
    ...client,
    redirectUris: JSON.parse(client.redirectUris),
    grants: JSON.parse(client.grants),
    scope: client.scope ? JSON.parse(client.scope) : undefined,
  };
};

const generateClientId = () => crypto.randomBytes(16).toString('hex');
const generateClientSecret = () => crypto.randomBytes(32).toString('hex'); 