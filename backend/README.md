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

Install Node.js 20 or newer and start a local MySQL 8 server.

1. From the repository root, enter the backend folder and install dependencies.

   ```sh
   cd backend
   npm ci
   ```

2. Create or edit `backend/.env`. The database setup script reads the `DB_*` settings, while the running API reads `DATABASE_URL`. Point both to the same database. Replace the example username and password with your local MySQL credentials in both places.

   ```dotenv
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=moneywise_tracker
   DATABASE_URL=mysql://your_username:your_password@127.0.0.1:3306/moneywise_tracker
   JWT_SECRET=replace_with_generated_value
   ```

   Generate a signing secret with the following command and paste its output into `JWT_SECRET`. Use an account that can create the database and tables, and URL-encode any special characters in the password used in `DATABASE_URL`.

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. From `backend/`, initialize the database and start the API. On a fresh database, `npm run db:setup` creates all eight tables from [schema.sql](src/database/schema.sql) and loads the demo records from [seed.sql](src/database/seed.sql).

   ```sh
   npm run db:setup
   npm run dev
   ```

4. Open [the local tables endpoint](http://localhost:3000/tables). A JSON list containing `users`, `incomes`, and `expenses` confirms the API can read the initialized database. Leave the API running and follow the [frontend setup guide](../frontend/README.md#getting-started) in a second terminal.

## Try the app

1. **Explore a demo account.** Log in with `demo@moneywise.local` and the password `MoneyWise123!` to explore the sample records. To see another user's view, log out and use `second@moneywise.local` with the same password.
2. **Start fresh with your own account.** On the login page, select **Register** and enter your username, email, and password. After registering, log in with your new credentials to add your first income, expense, or savings goal.

## Database maintenance

Run `npm run db:schema` to apply the [schema](src/database/schema.sql) or `npm run db:seed` to load the [demo records](src/database/seed.sql) separately.
