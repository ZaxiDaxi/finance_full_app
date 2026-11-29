# MoneyWise Tracker backend

MoneyWise is an INFO653 course project. Its Express API stores account data in MySQL so users can track income and expenses, organize transactions by category, and fund savings goals from their available balance. See the [API endpoint guide](ENDPOINTS.md) for request and response examples.

## Collaborators and contributions

### Piseth Dararith

- **Express API foundation and MySQL connection** — Set up the Express server and its connection pool for MySQL.
- **Income tracking and month filtering** — Added endpoints to create, view, edit, and delete income records and filter them by month.
- **Frontend API integration** — Connected the frontend to the API so users’ financial records persist in MySQL across sessions.

### Hun Teng

- **Registration, login, and protected routes** — Implemented account registration and sign-in, and restricted access to routes that require authentication.
- **Dashboard summaries and period reports** — Worked on the endpoints for balance summaries and income and expense totals over a selected period.
- **Backend integration tests and API documentation** — Covered endpoint testing and documented request formats and expected responses for frontend developers.

### Kou Sok Panha

- **MySQL schema, migrations, and seed data** — Defined the database tables, prepared schema updates, and added demo records for local development.
- **Expenses and categories** — Added endpoints to manage expenses and their categories, with filters for month and category.
- **Savings goals and atomic funding** — Implemented savings goals and grouped funding updates in a database transaction so each contribution succeeds or fails as a unit.

## Setup

Use Node.js 20 or newer and either Docker Compose or a running MySQL 8 server.

1. From the repository root, enter the backend folder and install dependencies.

   ```sh
   cd backend
   npm ci
   ```

2. Start the bundled MySQL instance. It listens on port `3307`. If you already run MySQL locally, skip this command and use your server's credentials and port in the next step.

   ```sh
   docker compose -p moneywise-local up -d --wait
   ```

3. Create or edit `backend/.env`. The database setup script reads the `DB_*` settings, while the running API reads `DATABASE_URL`. Point both to the same database. These values match the bundled MySQL instance.

   ```dotenv
   DB_HOST=127.0.0.1
   DB_PORT=3307
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=moneywise_tracker
   DATABASE_URL=mysql://root@127.0.0.1:3307/moneywise_tracker
   JWT_SECRET=replace_with_generated_value
   ```

   Generate a signing secret with the following command and paste its output into `JWT_SECRET`. For an existing MySQL server, use an account that can create the database and tables, and URL-encode any special characters in the password used in `DATABASE_URL`.

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

4. Create the tables, load the demo records, and start the API. Run both commands from `backend/`.

   ```sh
   npm run db:setup
   npm run dev
   ```

5. Open [the local tables endpoint](http://localhost:3000/tables). A JSON list containing `users`, `incomes`, and `expenses` confirms the API can read the initialized database. Leave the API running and follow the [frontend setup guide](../frontend/README.md#getting-started) in a second terminal.

## Demo accounts

Sign in with `demo@moneywise.local` or `second@moneywise.local`. Both seeded accounts use the password `MoneyWise123!`. Use the second account to check that each user sees their own records.

## Database maintenance

- Run `npm run db:schema` to apply the [schema](src/database/schema.sql) or `npm run db:seed` to load the [demo records](src/database/seed.sql) separately.
- For an existing database, review the [migration scripts](src/database/migrations/) to identify any updates it needs.
- To stop the bundled MySQL instance and preserve its data, run `docker compose -p moneywise-local stop` from `backend/`.
