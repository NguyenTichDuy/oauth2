# OAuth2 Authorization Server

A complete OAuth2 authorization server implementation in TypeScript with Express.js, supporting multiple grant types and PKCE.

## Features

- **Authorization Code Flow** with PKCE support
- **Client Credentials Flow**
- **Refresh Token Flow**
- **User Authentication** with login/consent UI
- **Admin API** for client and user management
- **PostgreSQL** database with Prisma ORM
- **Docker** deployment ready

## Quick Start

### Using Docker Compose

```bash
# Start all services
docker-compose up

# The server will be available at http://localhost:3000
# Prisma Studio at http://localhost:5555
```

### Local Development

```bash
# Install dependencies
yarn install

# Set up database
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/oauth2"
yarn db:migrate
yarn db:generate

# Start development server
yarn dev
```

## API Endpoints

### OAuth2 Endpoints

- `GET /auth/authorize` - Authorization endpoint
- `POST /auth/token` - Token endpoint
- `POST /auth/login` - User login (internal)
- `POST /auth/consent` - User consent (internal)

### Admin Endpoints

- `POST /admin/clients` - Create OAuth2 client
- `POST /admin/users` - Create user account

### Health Check

- `GET /health` - Server health status

## Usage Examples

### 1. Create a Client

```bash
curl -X POST http://localhost:3000/admin/clients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My App",
    "description": "Test application",
    "redirectUris": ["http://localhost:8000/callback"],
    "grants": ["authorization_code", "refresh_token"]
  }'
```

Response:
```json
{
  "client_id": "abc123...",
  "client_secret": "def456...",
  "name": "My App",
  "redirect_uris": ["http://localhost:8000/callback"],
  "grants": ["authorization_code", "refresh_token"]
}
```

### 2. Create a User

```bash
curl -X POST http://localhost:3000/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "user@example.com",
    "password": "password123",
    "scope": ["read", "write"]
  }'
```

### 3. Authorization Code Flow

1. **Redirect user to authorization endpoint:**
   ```
   GET /auth/authorize?response_type=code&client_id=abc123&redirect_uri=http://localhost:8000/callback&scope=read+write&state=xyz
   ```

2. **User logs in and grants consent** (handled by web UI)

3. **Exchange code for tokens:**
   ```bash
   curl -X POST http://localhost:3000/auth/token \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d 'grant_type=authorization_code&client_id=abc123&code=auth_code_here&redirect_uri=http://localhost:8000/callback'
   ```

   Response:
   ```json
   {
     "access_token": "token123...",
     "token_type": "Bearer",
     "expires_in": 3600,
     "refresh_token": "refresh456..."
   }
   ```

### 4. Refresh Token

```bash
curl -X POST http://localhost:3000/auth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'grant_type=refresh_token&client_id=abc123&refresh_token=refresh456...'
```

### 5. Client Credentials Flow

```bash
curl -X POST http://localhost:3000/auth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'grant_type=client_credentials&client_id=abc123&client_secret=def456...'
```

## Supported Grant Types

- `authorization_code` - Full OAuth2 flow with user consent
- `client_credentials` - Machine-to-machine authentication
- `refresh_token` - Token renewal

## Security Features

- **PKCE** (Proof Key for Code Exchange) support
- **Password hashing** with bcrypt
- **Token expiration** and validation
- **Client secret validation**
- **Redirect URI validation**
- **Scope validation**

## Database Schema

- **Clients** - OAuth2 applications
- **Users** - End users with credentials
- **Tokens** - Access and refresh tokens
- **AuthorizationCodes** - Temporary codes for authorization flow
- **Scopes** - Permission definitions

## Configuration

Environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 3000)
- `HOST` - Server host (default: localhost)

## Development

```bash
# Run tests
yarn test

# Generate Prisma client
yarn db:generate

# Run migrations
yarn db:migrate

# Open Prisma Studio
yarn db:studio
```

## Deployment

The application is containerized and can be deployed using Docker Compose:

```bash
docker-compose up -d
```

For production, ensure:
- HTTPS is enabled
- Database credentials are secure
- Environment variables are properly set
- Regular token cleanup is scheduled
