# PostgreSQL Migration Guide

The app has been migrated from SQLite to PostgreSQL for Vercel compatibility.

## What Changed

1. ✅ Prisma schema updated to use `postgresql` provider
2. ✅ Removed libsql adapter dependencies
3. ✅ Downgraded to Prisma 6.19.1 (stable version with better PostgreSQL support)
4. ✅ Updated Prisma client configuration
5. ✅ Removed Prisma 7 config file (prisma.config.ts)
6. ✅ Updated documentation

## Next Steps

### 1. Set Up PostgreSQL Database

#### Option A: Docker (Recommended for Local Development)
The easiest way to run PostgreSQL locally:

```bash
# Start PostgreSQL container
docker-compose up -d

# The database will be available at:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_foundation"
```

The Docker container will:
- Create a PostgreSQL 16 database
- Expose it on port 5432
- Persist data in a Docker volume
- Auto-restart on reboot

To stop the container:
```bash
docker-compose down
```

To stop and remove all data:
```bash
docker-compose down -v
```

#### Option B: Supabase (Recommended for Preview/Production)
Perfect for Vercel preview deployments and production:

1. Sign up at https://supabase.com (free tier available)
2. Create a new project
3. Go to **Settings > Database**
4. Copy the connection string (URI format)
   - Use the "Connection string" option under "Connection string"
   - Choose "URI" format
5. Use it as `DATABASE_URL` in your `.env.local` (for local) or Vercel environment variables (for deployment)

**For Vercel deployment:**
- Add `DATABASE_URL` as an environment variable in Vercel dashboard
- Supabase connection strings work perfectly with Vercel's serverless functions

#### Option C: Vercel Postgres (Alternative for Production)
```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Link your project (if not already linked)
vercel link

# Create a Postgres database
vercel postgres create

# The DATABASE_URL will be automatically available in your Vercel environment
```

#### Option D: Local PostgreSQL (Manual Installation)
```bash
# Install PostgreSQL (macOS)
brew install postgresql@16
brew services start postgresql@16

# Create database
createdb financial_foundation

# Connection string format
# DATABASE_URL="postgresql://your_username@localhost:5432/financial_foundation"
```

### 2. Update Environment Variables

Update your `.env.local` file:

```env
# PostgreSQL connection string (replace with your actual connection string)
DATABASE_URL="postgresql://user:password@host:5432/database_name"

# NextAuth
AUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:6001"

# OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 3. Reset and Create New Migration

Since the existing migrations are SQLite-specific, you'll need to create a fresh migration for PostgreSQL:

```bash
# Option 1: Reset and create new migration (⚠️ This will delete all existing data)
npx prisma migrate reset
npx prisma migrate dev --name init_postgresql

# Option 2: Create new migration without reset (if you want to preserve migration history)
npx prisma migrate dev --name init_postgresql
```

**Note:** If you're migrating from SQLite with existing data, you'll need to export your data first and import it into PostgreSQL, or use a migration tool.

### 4. Generate Prisma Client

After creating the migration:

```bash
npx prisma generate
```

### 5. Verify the Setup

```bash
# Start the development server
npm run dev

# (Optional) Open Prisma Studio to view your database
npx prisma studio
```

## Important Notes

- ⚠️ **Existing SQLite data**: If you have existing data in SQLite, you'll need to export it and import it into PostgreSQL manually, or use a migration tool.
- ✅ **Vercel Deployment**: When deploying to Vercel, the `DATABASE_URL` from Vercel Postgres will be automatically set. Make sure to run migrations during deployment.
- 🔒 **Connection Strings**: Never commit connection strings with passwords to version control. Always use environment variables.
- 📦 **Old Migrations**: The old SQLite migrations in `prisma/migrations/` can be kept for reference or deleted if you're starting fresh.

## Troubleshooting

### Error: "Environment variable not found: DATABASE_URL"
- Make sure your `.env.local` file exists and contains `DATABASE_URL`
- Verify the connection string format is correct (starts with `postgresql://`)

### Error: "Can't reach database server"
- Verify your PostgreSQL server is running
- Check your connection string (host, port, database name)
- For cloud providers, check if your IP is whitelisted (if required)

### Error: "relation does not exist"
- Run migrations: `npx prisma migrate dev`
- Generate Prisma client: `npx prisma generate`

### Migration conflicts
- If you have conflicts, you can reset: `npx prisma migrate reset` (⚠️ deletes all data)
- Or manually resolve conflicts in the migration files

