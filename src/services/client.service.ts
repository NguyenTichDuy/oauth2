import prisma from '../database/db.service';
import crypto from 'crypto';

export const getClient = async (clientId: string) => {
  return prisma.client.findUnique({
    where: { clientId }
  });
};

export const validateClient = async (clientId: string, clientSecret: string) => {
  const client = await prisma.client.findUnique({
    where: { clientId }
  });
  
  if (!client || client.clientSecret !== clientSecret) {
    return false;
  }
  
  return true;
};

export const createClient = async (name: string, redirectUris: string[]) => {
  const clientId = generateClientId();
  const clientSecret = generateClientSecret();
  
  return prisma.client.create({
    data: {
      id: crypto.randomUUID(),
      clientId,
      clientSecret,
      name,
      redirectUris: JSON.stringify(redirectUris),
      grants: JSON.stringify(['authorization_code', 'client_credentials', 'refresh_token']),
      trusted: false
    }
  });
};

const generateClientId = () => crypto.randomBytes(16).toString('hex');
const generateClientSecret = () => crypto.randomBytes(32).toString('hex'); 