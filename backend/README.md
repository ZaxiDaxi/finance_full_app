# MoneyWise backend

MoneyWise is an INFO653 backend course project built with Node.js, Express, and MySQL. Its main resource is a financial transaction.

## Team members

Add every team member's full name here before submission.

## Requirements

- Node.js 20 or newer
- MySQL 8.0 or newer
- MySQL command-line client

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and enter your local MySQL settings. Do not commit `.env`.

3. Create the database and load the sample data:

   ```bash
   npm run db:setup
   ```

   This command reads the MySQL credentials from `.env` and creates missing tables and demo records without dropping the database.

4. Start the application:

   ```bash
   npm run dev
   ```

The application runs at `http://localhost:3000`.

Frontend developers can find request bodies, response shapes and integration flows in the [API endpoint guide](ENDPOINTS.md).

## Connected frontend

The React frontend is in `final_project_personal_financial_tracker/`. Its development server proxies `/api` to the backend at `http://127.0.0.1:3000`, including authentication cookies.

For the isolated local MySQL database, start Docker Desktop and run:

```powershell
docker compose -p moneywise-local up -d --wait
```

Use `DB_HOST=127.0.0.1`, `DB_PORT=3307`, `DB_USER=root`, an empty `DB_PASSWORD`, and `DB_NAME=moneywise_tracker` in the backend `.env`. Keep a unique `JWT_SECRET` in that file.

Install frontend dependencies once, prepare the database, then start both apps from this folder:

```powershell
npm.cmd --prefix final_project_personal_financial_tracker install
npm.cmd run db:setup
npm.cmd run dev:full
```

Open **http://127.0.0.1:5173/**. Demo login: `demo@moneywise.local` / `MoneyWise123!`. The second account is `second@moneywise.local` with the same password.

Connected features: registration, login, session restoration, logout, income and expense creation/editing/deletion, categories, dashboard totals, and reports. Income supports month filtering; expenses support category and month filtering. Refreshing reloads income and expenses from MySQL.

Savings goals and contributions use the authenticated savings API. User profile image uploads (JPEG, PNG, or WebP up to 2 MB) are supported; receipt uploads are not implemented. Existing `financeData` browser records are not imported into MySQL.

To stop the local database without deleting its data: `docker compose -p moneywise-local stop`.

## Database

The project currently uses these tables:

- `users`: login accounts with bcrypt password hashes
- `categories`: transaction categories
- `incomes` and `expenses`: records linked to their owner and category
- `refresh_tokens`: hashed refresh tokens for login sessions
- `revoked_access_tokens`: hashed access tokens invalidated on logout until expiration
- `savings_goals` and `savings_allocations`: goals and contributions used by the savings and balance endpoints

Database setup files:

- `src/database/schema.sql`: creates the database and tables
- `src/database/seed.sql`: inserts eight typed categories, two demo users, three incomes, and seven expenses
- `src/database/migrations/001_refresh_tokens.sql`: adds the session table to an existing database
- `src/database/migrations/002_drop_transaction_status.sql`: drops the `status` column from `incomes` and `expenses` on an existing database
- `src/database/migrations/003_add_user_profile_image.sql`: adds the `profile_image` column to `users` on an existing database
- `src/database/migrations/005_revoked_access_tokens.sql`: adds the revoked access tokens table to an existing database

The Node-based setup scripts read your `.env` and work in PowerShell without the MySQL command-line client. They create missing tables and seed missing demo records without dropping the database.

To run the scripts separately:

```bash
npm run db:schema
npm run db:seed
```

## Demo accounts

Both fictional accounts use the password `MoneyWise123!`:

| Username | Email |
| --- | --- |
| `moneywise_demo` | `demo@moneywise.local` |
| `second_demo` | `second@moneywise.local` |

Only bcrypt password hashes are stored in MySQL. The second account is for testing ownership restrictions.

## Required features

The completed application must support registration, login/logout, browsing and viewing transactions, creating transactions, editing or deleting only the owner's transactions, search or category filtering, and one optional JPEG or PNG upload per transaction.

## Known limitations

Update this section before submission with any incomplete behavior or known issues.
