# MoneyWise Tracker

MoneyWise Tracker is a personal finance web application built with React and Vite. It helps users record income, track expenses, review financial reports, and manage savings goals from one responsive dashboard.

## Features

- Dashboard summary for total balance, income, expenses, and savings progress.
- Income management with add, edit, delete, and month filtering.
- Expense management with add, edit, delete, category creation, category filtering, and month filtering.
- Reports page with day, week, month, and year filters for income vs. expense analysis.
- Savings goals with target dates, progress tracking, funding from the current balance, and completed-goal clearing.
- Authenticated backend storage for income, expenses, and categories, with cookie-based session restoration.
- Account-scoped savings goals and allocations stored in MySQL.
- Responsive navigation and layouts for desktop and smaller screens.

## Tech Stack

- React 19
- Vite 8
- React Router
- Tailwind CSS
- Lucide React icons
- Express/MySQL backend for financial records and savings goals

## Repository Structure

```text
.
├── public/                  # Static public assets
├── src/
│   ├── components/          # Shared UI components
│   ├── context/             # FinanceContext and useFinance hook
│   ├── data/                # Seed data files
│   ├── pages/               # Route-level screens
│   ├── App.jsx              # Application routes
│   ├── main.jsx             # React entry point and providers
│   └── index.css            # Tailwind import and global styles
├── index.html
├── package.json
├── vite.config.js
└── REPORT.md
```

## Prerequisites

Use Node.js 22.13 or newer on the 22.x LTS line and npm. Start the Express API using the [backend setup guide](../backend/README.md#setup) and leave it running. The frontend connects to Express whether the backend uses Layerbase or local MySQL. Database credentials and the JWT signing secret belong in `backend/.env`.

## Getting Started

1. Open a second terminal at the repository root and install the frontend dependencies.

   ```sh
   cd frontend
   npm ci
   ```

2. Create `frontend/.env` from the included template. If you already have this file, edit it in place.

   ```sh
   cp .env.example .env
   ```

   For a backend running locally on port 3000, use these values:

   ```dotenv
   VITE_API_BASE_URL=/api
   API_PROXY_TARGET=http://127.0.0.1:3000
   ```

   The browser sends requests to `/api`. Vite forwards them to `API_PROXY_TARGET`. If Express runs on a different host or port, update the proxy target to that server’s origin, without a trailing `/api`.

3. Start Vite and open [MoneyWise](http://127.0.0.1:5173). Restart Vite after changing `.env`.

   ```sh
   npm run dev
   ```

4. Log in with the [demo credentials](../backend/README.md#try-the-app) or select **Register** to create an account. Signing in and loading the dashboard checks the frontend-to-API connection.

## Available Scripts

```bash
npm run dev
```

Starts the Vite development server with hot module replacement.

```bash
npm run build
```

Creates a production build in the `dist/` folder.

```bash
npm run preview
```

Serves the production build locally after running `npm run build`.

```bash
npm run lint
```

Runs ESLint across the project.

## Application Routes

- `/` - Dashboard overview
- `/income` - Income records
- `/expense` - Expense records
- `/reports` - Financial reports
- `/savings-goals` - Savings goal tracking

## Data Persistence

The Express API stores income, expenses, categories, and savings goals in MySQL. The frontend loads the signed-in user's records through the API.

For a production build, configure `VITE_API_BASE_URL` before running `npm run build`. Use `/api` if your hosting forwards that path to Express. For a separate API origin, use its full URL including `/api` and set `FRONTEND_ORIGIN` on the backend to the exact frontend origin. `API_PROXY_TARGET` configures the Vite development server.

## Notes

- The app requires the MoneyWise backend and MySQL.
- Income, expenses, categories and savings goals belong to the signed-in account.
- The dashboard, reports, income, expense, and savings pages all read and update shared finance state through `FinanceContext`.
