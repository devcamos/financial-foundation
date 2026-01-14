# Financial Foundation App

A comprehensive financial tracking application built on the JS Full Stack App Template. Track every penny, calculate your burn rate, build your emergency fund, eliminate leaks, and capture all income.

## Features

### 🎯 Five Financial Foundation Pillars

1. **Track Every Penny** (Resilience: implicit capital)
   - Simple expense tracking
   - Categorize spending
   - Know exactly where your money goes

2. **Know Your Burn Rate** (Resilience: implicit capital)
   - Calculate monthly minimum survival cost
   - Understand how long your money will last
   - Plan for financial sustainability

3. **Emergency Fund** (Capital, Resilience)
   - Save £1,000 as your first financial goal
   - 30-60 day safety net target
   - Build financial resilience
   - Track runway and progress toward your target

4. **Eliminate One Leak** (Resilience: implicit capital)
   - Track all subscriptions
   - Identify lowest-value expenses
   - Cut unnecessary recurring costs

5. **Capture All Income** (Capital, Resilience)
   - Track all income sources
   - Claim tax benefits
   - Don't leave money on the table

### 📚 The Freedom Ladder Framework

This app provides **agnostic tools** designed to support your financial journey regardless of your current level. The tools are flexible and work for everyone—from building your first emergency fund to managing multiple income streams.

For a comprehensive guide on the Freedom Ladder progression system (Level 0: Dependency → Level 3: Ownership), see [FREEDOM_LADDER_GUIDE.md](./FREEDOM_LADDER_GUIDE.md).

**Philosophy:** The tools are purposefully generic. Use them in your own way, at your own pace, for your own goals. The framework is a guide—your path is unique.

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- (Optional) PostgreSQL for production (SQLite used by default)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database:

   **For Local Development (Docker - Recommended):**
   ```bash
   # Start PostgreSQL container
   npm run db:up
   
   # Or manually:
   docker-compose up -d
   ```
   
   The database will be available at: `postgresql://postgres:postgres@localhost:5432/financial_foundation`

   **For Preview/Production (Supabase - Recommended):**
   - Sign up at https://supabase.com (free tier available)
   - Create a new project
   - Go to Settings > Database
   - Copy the connection string (URI format)
   - Use it as `DATABASE_URL` in Vercel environment variables

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your values:
   ```env
   # For local Docker:
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_foundation"
   
   # For Supabase (preview/prod):
   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
   
   AUTH_SECRET="your-secret-key-here" # Generate with: openssl rand -base64 32
   NEXTAUTH_URL="http://localhost:6001"
   ```

4. Initialize the database:
```bash
npm run db:migrate
# Or: npx prisma migrate dev --name init
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:6001`

## Project Structure

```
financial-foundation/
├── app/
│   ├── api/
│   │   ├── expenses/          # Expense tracking API
│   │   ├── income/            # Income tracking API
│   │   ├── emergency-fund/    # Emergency fund API
│   │   └── subscriptions/     # Subscription management API
│   ├── dashboard/             # Main dashboard
│   ├── login/                 # Login page
│   └── signup/                # Registration page
├── components/
│   └── DashboardContent.tsx   # Main dashboard component
├── lib/
│   ├── auth.ts                # NextAuth.js configuration
│   ├── prisma.ts              # Prisma client
│   └── useUser.ts             # User data hook
└── prisma/
    └── schema.prisma          # Database schema
```

## Database Schema

The app uses the following main models:

- **Expense**: Track daily expenses with categories
- **Income**: Record all income sources
- **EmergencyFund**: Track emergency fund progress
- **Subscription**: Manage recurring subscriptions

## API Routes

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create a new expense

### Income
- `GET /api/income` - Get all income sources
- `POST /api/income` - Add a new income source

### Emergency Fund
- `GET /api/emergency-fund` - Get emergency fund status
- `POST /api/emergency-fund` - Update emergency fund

### Subscriptions
- `GET /api/subscriptions` - Get all subscriptions
- `POST /api/subscriptions` - Add a new subscription

## Development

### Database Commands

```bash
# Start PostgreSQL (Docker)
npm run db:up

# Stop PostgreSQL
npm run db:down

# Reset database (removes all data)
npm run db:reset

# Run migrations
npm run db:migrate

# Open Prisma Studio (database GUI)
npm run db:studio

# Generate Prisma Client
npm run db:generate
```

### Building for Production

```bash
npm run build
npm start
```

## Deployment

This app is ready for deployment on Vercel, Railway, or any platform that supports Next.js.

For production on Vercel:
- **Recommended:** Use Supabase (free tier available, perfect for preview/production)
  - Create a Supabase project
  - Copy connection string from Settings > Database
  - Add `DATABASE_URL` in Vercel environment variables
- **Alternative:** Use Vercel Postgres (integrated with Vercel)
- Configure `AUTH_SECRET` and `NEXTAUTH_URL` in Vercel environment variables
- Configure OAuth providers if needed
- Database backups are handled automatically by your provider
- Migrations can run automatically on deployment (configure in Vercel)

## Tech Stack

- **Next.js 16** - React framework
- **NextAuth.js v5** - Authentication
- **Prisma** - Database ORM
- **PostgreSQL** - Database (compatible with Vercel Postgres, Supabase, Neon, etc.)
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling

## License

Built on the JS Full Stack App Template. See template README for more details.

---

**Build your financial foundation, one step at a time. 💰**
