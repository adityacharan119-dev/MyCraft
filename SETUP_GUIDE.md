# MyCraft - PostgreSQL Setup Guide

## Summary of Changes

Your MyCraft website has been upgraded with:
1. **PostgreSQL Database** - Migrated from SQLite for better scalability
2. **(Removed) AI Bot Assistant** - AI bot has been removed from this project

---

## Part 1: PostgreSQL Setup

### Prerequisites
- PostgreSQL installed on your system
- Node.js 16+ installed

### Step 1: Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

**Windows:**
Download from https://www.postgresql.org/download/windows/

### Step 2: Create Database and User

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE customcraft;

# Create user
CREATE USER customcraft_user WITH PASSWORD 'your_secure_password';

# Grant privileges
ALTER ROLE customcraft_user SET client_encoding TO 'utf8';
ALTER ROLE customcraft_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE customcraft_user SET default_transaction_deferrable TO on;
ALTER ROLE customcraft_user SET default_transaction_read_only TO off;
GRANT ALL PRIVILEGES ON DATABASE customcraft TO customcraft_user;

# Exit psql
\q
```

### Step 3: Configure Environment Variables

1. Copy the example file:
```bash
cd backend
cp .env.example .env
```

2. Edit `.env` with your PostgreSQL credentials:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=customcraft_user
DB_PASSWORD=your_secure_password
DB_NAME=customcraft
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### Step 4: Update Backend Dependencies

```bash
cd backend
# Remove old SQLite dependencies
npm uninstall sqlite3

# Install new PostgreSQL dependencies
npm install pg@8.11.3

# Install all dependencies
npm install
```

---

<!-- AI bot removed: previous setup instructions were here -->

---

## Part 3: Database Tables Overview

### New Tables Created:

- No AI-specific tables are created in this release. The database includes core tables for products, users, and orders.

### Existing Tables (Migrated to PostgreSQL):
- `users` - User accounts and authentication
- `products` - Product catalog
- `orders` - Customer orders
- `order_items` - Order line items

---

## Part 4: API Endpoints

<!-- AI endpoints removed -->

---

## Part 5: Running the Application

### Start Backend
```bash
cd backend
npm run dev
# or for production
npm start
```

### Start Frontend
```bash
cd ..
npm run dev
```

---

## Part 6: Troubleshooting

### PostgreSQL Connection Issues
```bash
# Check if PostgreSQL is running
sudo service postgresql status

# Restart PostgreSQL
sudo service postgresql restart

# Test connection
psql -U customcraft_user -d customcraft -h localhost
```

<!-- OpenAI integration removed; no API key required -->

### Database Migration Issues
If tables don't exist on first run:
```bash
# The app will auto-create tables on startup
# If issues persist, manually run:
psql -U customcraft_user -d customcraft -f schema.sql
```

---

## Part 7: Performance Tips

1. **Index Important Columns** - For large datasets, add indexes to frequently queried fields
2. **Connection Pooling** - Already configured in backend (pg Pool)
3. **Cache Responses** - Consider caching common product data responses
4. **Backup Database** - Regular backups recommended for production
   ```bash
   pg_dump -U customcraft_user customcraft > backup.sql
   ```

---

## Part 8: Security Considerations

1. Change default JWT_SECRET in production
2. Use strong PostgreSQL passwords
3. Enable SSL/TLS for database connections in production
4. Restrict API keys and never commit them to version control
5. Use HTTPS in production
6. Implement rate limiting for sensitive endpoints

---

## Next Steps

1. ✅ Database is set up - PostgreSQL ready
2. ✅ Frontend and backend are configured
3. ⏭️ Test the application locally
6. ⏭️ Deploy to production

---

## Support

For issues with:
- **PostgreSQL**: https://www.postgresql.org/docs/
- **OpenAI API**: https://platform.openai.com/docs/
- **Express.js**: https://expressjs.com/

---

Created: February 12, 2026
