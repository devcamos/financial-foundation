# Docker Setup Guide

This project uses Docker Compose to run PostgreSQL locally, making it easy to develop without installing PostgreSQL directly on your machine.

## Quick Start

1. **Start the database:**
   ```bash
   npm run db:up
   # Or: docker-compose up -d
   ```

2. **Verify it's running:**
   ```bash
   docker ps
   # You should see 'financial-foundation-db' container
   ```

3. **Check logs (if needed):**
   ```bash
   docker-compose logs -f postgres
   ```

4. **Use the connection string in `.env.local`:**
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_foundation"
   ```

5. **Run migrations:**
   ```bash
   npm run db:migrate
   ```

## Available Commands

- `npm run db:up` - Start PostgreSQL container
- `npm run db:down` - Stop PostgreSQL container
- `npm run db:reset` - Stop container and remove all data (fresh start)
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:generate` - Generate Prisma Client

## Container Details

- **Image:** `postgres:16-alpine` (lightweight, latest PostgreSQL)
- **Port:** `5432` (standard PostgreSQL port)
- **Database:** `financial_foundation`
- **Username:** `postgres`
- **Password:** `postgres`
- **Data persistence:** Data is stored in a Docker volume (`postgres_data`)

## Troubleshooting

### Port 5432 already in use

If you have PostgreSQL running locally on port 5432:

1. **Option 1:** Stop your local PostgreSQL service
   ```bash
   # macOS (if installed via Homebrew)
   brew services stop postgresql@16
   ```

2. **Option 2:** Change the port in `docker-compose.yml`
   ```yaml
   ports:
     - "5433:5432"  # Use 5433 instead of 5432
   ```
   Then update your `DATABASE_URL` to use port `5433`.

### Container won't start

```bash
# Check logs
docker-compose logs postgres

# Remove and recreate
docker-compose down -v
docker-compose up -d
```

### Reset everything

If you want to start fresh:
```bash
npm run db:reset
npm run db:migrate
```

## Production/Preview

For Vercel preview deployments and production, use **Supabase** instead of Docker:

1. Create a Supabase project
2. Copy the connection string from Settings > Database
3. Add it as `DATABASE_URL` in Vercel environment variables
4. Your migrations will run automatically on deployment (if configured)

See `POSTGRESQL_MIGRATION.md` for Supabase setup instructions.

