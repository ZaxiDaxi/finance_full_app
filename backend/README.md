# MoneyWise Tracker backend

MoneyWise is an INFO653 course project. Its Express API stores account data in MySQL so users can track income and expenses, organize transactions by category, and fund savings goals from their available balance. See the [API endpoint guide](ENDPOINTS.md) for request and response examples.

## Collaborators and contributions

| Collaborator | Task | Description |
| --- | --- | --- |
| Piseth Dararith | Express API foundation and MySQL connection | Set up the Express server and its connection pool for MySQL. |
| Piseth Dararith | Income tracking and month filtering | Added endpoints to create, view, edit, and delete income records and filter them by month. |
| Piseth Dararith | Frontend API integration | Connected the frontend to the API so users’ financial records persist in MySQL across sessions. |
| Hun Teng | Registration, login, and protected routes | Implemented account registration and sign-in, and restricted access to routes that require authentication. |
| Hun Teng | Dashboard summaries and period reports | Worked on the endpoints for balance summaries and income and expense totals over a selected period. |
| Hun Teng | Backend integration tests and API documentation | Covered endpoint testing and documented request formats and expected responses for frontend developers. |
| Kou Sok Panha | MySQL schema and seed data | Defined the database tables and their relationships, and added demo records for local development. |
| Kou Sok Panha | Expenses and categories | Added endpoints to manage expenses and their categories, with filters for month and category. |
| Kou Sok Panha | Savings goals and atomic funding | Implemented savings goals and grouped funding updates in a database transaction so each contribution succeeds or fails as a unit. |

## Setup

Install Node.js 20 or newer. From the repository root, install the backend dependencies:

```sh
cd backend
npm ci
```

Create a file named `.env` in `backend/`. Both database options require a `JWT_SECRET` for signing login tokens. Generate a value with the command below and save it as `JWT_SECRET=<generated value>` in that file.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### Option 1 — Layerbase cloud MySQL

MoneyWise uses a free cloud MySQL database hosted on Layerbase. Create a Layerbase account, log in, and open your MySQL database. Copy its MySQL connection string and paste the full value into `backend/.env`:

```dotenv
DATABASE_URL="paste_your_layerbase_mysql_connection_string_here"
```

For a database that already contains the MoneyWise tables, this is the only database setting the API needs. Continue to **Start the API** below.

If you created an empty cloud database, initialize it first. The project's setup script reads five separate settings: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`. Add these to the same file using your **Layerbase** connection details, then run `npm run db:setup` from `backend/` with an account allowed to create the database and tables. This loads the eight tables and demo records.

### Option 2 — Local MySQL with MySQL Workbench

The project uses Layerbase by default. The API reads its connection string from `DATABASE_URL` in [database.js](src/config/database.js), so a local MySQL URL works with the existing code. If you want the API to connect using only the five `DB_*` settings below, update the connection pool in that file to read those settings individually.

Start your local MySQL 8 server. If you use MySQL Workbench, use the hostname, port, username, and password you use to connect in Workbench. Set both `DATABASE_URL` for the running API and the five `DB_*` values for the setup script in `backend/.env`. Both must point to the same local database.

```dotenv
DATABASE_URL="mysql://your_username:your_password@127.0.0.1:3306/moneywise_tracker"
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD="your_password"
DB_NAME=moneywise_tracker
```

Replace the example credentials in both places. URL-encode special characters in the username or password inside `DATABASE_URL`, and use the original values in `DB_USER` and `DB_PASSWORD`. From `backend/`, run `npm run db:setup` to create the tables and load the demo records.

### Start the API

Run `npm run dev` from `backend/`. Open [the local tables endpoint](http://localhost:3000/tables) and check that the response includes `users`, `incomes`, and `expenses`. Leave the API running and follow the [frontend setup guide](../frontend/README.md#getting-started) in a second terminal.

## Try the app

1. **Explore a demo account.** Log in with `demo@moneywise.local` and the password `MoneyWise123!` to explore the sample records. To see another user's view, log out and use `second@moneywise.local` with the same password.
2. **Start fresh with your own account.** On the login page, select **Register** and enter your username, email, and password. After registering, log in with your new credentials to add your first income, expense, or savings goal.

## Database maintenance

Run these commands from `backend/`. They connect using `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `backend/.env`. To load demo data into the database your API uses, make sure those settings point to the same database as `DATABASE_URL`.

| Command | What it does |
| --- | --- |
| `npm run db:setup` | Runs the schema first, then the seed file. A fresh database gets all eight tables, sample categories, two demo accounts, and fictional income and expense records. |
| `npm run db:schema` | Creates missing tables from [schema.sql](src/database/schema.sql). |
| `npm run db:seed` | Loads the [demo data](src/database/seed.sql) into existing tables. Rerunning the seed skips matching records. |
