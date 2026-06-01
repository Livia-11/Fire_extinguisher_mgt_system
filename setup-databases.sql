-- Run this once in psql to create all required databases.
-- Connect as postgres user: psql -U postgres
-- Then run: \i setup-databases.sql

CREATE DATABASE auth_db;
CREATE DATABASE clients_db;
CREATE DATABASE assets_db;
CREATE DATABASE notifications_db;
CREATE DATABASE escalations_db;

-- Verify
\l
