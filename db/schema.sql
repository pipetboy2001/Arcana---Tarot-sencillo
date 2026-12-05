CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tablas de Auth.js (adapter @auth/pg-adapter), con columna extra is_admin.
CREATE TABLE IF NOT EXISTS verification_token
(
  identifier TEXT NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  token TEXT NOT NULL,
  PRIMARY KEY (identifier, token)
);

CREATE TABLE IF NOT EXISTS users
(
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  "emailVerified" TIMESTAMPTZ,
  image TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS accounts
(
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at BIGINT,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, "providerAccountId")
);

CREATE TABLE IF NOT EXISTS sessions
(
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMPTZ NOT NULL,
  "sessionToken" TEXT NOT NULL UNIQUE
);

-- Correos que el admin autoriza para poder iniciar sesión.
CREATE TABLE IF NOT EXISTS allowed_emails
(
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Registro de lecturas de tarot.
CREATE TABLE IF NOT EXISTS readings
(
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  person TEXT NOT NULL,
  question TEXT,
  cards JSONB NOT NULL,
  synthesis TEXT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fecha en que ocurrió la lectura (distinta de created_at); opcional porque
-- no siempre se sabe para lecturas antiguas cargadas a mano.
ALTER TABLE readings ADD COLUMN IF NOT EXISTS reading_date DATE;
