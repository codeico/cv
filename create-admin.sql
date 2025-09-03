-- Script untuk membuat admin user
-- Jalankan di Supabase SQL Editor

-- Insert admin user ke auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@admin.com',
  crypt('@@@Top876@@@', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Insert admin user ke auth.identities
INSERT INTO auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  (SELECT id FROM auth.users WHERE email = 'admin@admin.com' LIMIT 1),
  jsonb_build_object(
    'sub', (SELECT id FROM auth.users WHERE email = 'admin@admin.com' LIMIT 1)::text,
    'email', 'admin@admin.com'
  ),
  'email',
  NOW(),
  NOW()
);