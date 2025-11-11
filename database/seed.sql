-- Seed data for development
-- Creates test users for testing the CallPe application

-- Insert test users
INSERT INTO users (id, display_name, email, phone, avatar_url) VALUES
  ('123e4567-e89b-12d3-a456-426614174000', 'Samit Barai', 'samit@callpe.com', '+1234567890', NULL),
  ('123e4567-e89b-12d3-a456-426614174001', 'Arun Kumar', 'arun@callpe.com', '+1234567891', NULL),
  ('123e4567-e89b-12d3-a456-426614174002', 'Dev Sharma', 'dev@callpe.com', '+1234567892', NULL),
  ('123e4567-e89b-12d3-a456-426614174003', 'Priya Patel', 'priya@callpe.com', '+1234567893', NULL)
ON CONFLICT (phone) DO NOTHING;
