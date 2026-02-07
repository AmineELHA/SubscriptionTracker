# PostgreSQL Database Setup

## Start PostgreSQL Service

```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql  # To start on boot
```

## Create Database

```bash
# Connect to PostgreSQL as the postgres user
sudo -u postgres psql

# Inside psql, run:
CREATE DATABASE subscription_tracker;

# Optional: Create a specific user (recommended for production)
CREATE USER subtracker WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE subscription_tracker TO subtracker;

# Exit psql
\q
```

## Update Configuration (if using custom user)

If you created a custom user, update `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=subtracker
spring.datasource.password=your_secure_password
```

## Verify Connection

```bash
psql -U postgres -d subscription_tracker -c "SELECT version();"
```

You should see your PostgreSQL version if the connection works!
