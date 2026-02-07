-- Run this as postgres user to grant schema permissions
-- Connect to the database first: \c subscription_tracker

-- Grant all privileges on the public schema
GRANT ALL ON SCHEMA public TO subtracker;

-- Grant privileges on all tables in public schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO subtracker;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO subtracker;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO subtracker;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO subtracker;
