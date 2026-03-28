import bcrypt from 'bcrypt';
import prisma from '../database/db.service';

export interface CreateUserData {
  username: string;
  email?: string;
  password: string;
  scope?: string[];
}

export interface User {
  id: string;
  username: string;
  email?: string;
  scope?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const createUser = async (data: CreateUserData): Promise<User> => {
  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      username: data.username,
      email: data.email,
      password: hashedPassword,
      scope: data.scope ? JSON.stringify(data.scope) : null,
    },
    select: {
      id: true,
      username: true,
      email: true,
      scope: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    ...user,
    scope: user.scope ? JSON.parse(user.scope) : undefined,
  };
};

export const findUserByUsername = async (username: string): Promise<User | null> => {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      email: true,
      scope: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    scope: user.scope ? JSON.parse(user.scope) : undefined,
  };
};

export const findUserById = async (id: string): Promise<User | null> => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      email: true,
      scope: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    scope: user.scope ? JSON.parse(user.scope) : undefined,
  };
};

export const verifyPassword = async (username: string, password: string): Promise<User | null> => {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      email: true,
      password: true,
      scope: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;

  return {
    id: user.id,
    username: user.username,
    email: user.email || undefined,
    scope: user.scope ? JSON.parse(user.scope) : undefined,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};