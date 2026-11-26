# MoneyWise Tracker

MoneyWise Tracker is a personal finance web application built with React and Vite. It helps users record income, track expenses, review financial reports, and manage savings goals from one responsive dashboard.

## Features

- Dashboard summary for total balance, income, expenses, and savings progress.
- Income management with add, edit, delete, and month filtering.
- Expense management with add, edit, delete, category creation, category filtering, and month filtering.
- Reports page with day, week, month, and year filters for income vs. expense analysis.
- Savings goals with target dates, progress tracking, funding from the current balance, and completed-goal clearing.
- Authenticated backend storage for income, expenses, and categories, with cookie-based session restoration.
- Browser storage for the savings demo, separated by account.
- Responsive navigation and layouts for desktop and smaller screens.

## Tech Stack

- React 19
- Vite 8
- React Router
- Tailwind CSS
- Lucide React icons
- Express/MySQL backend for financial records; browser `localStorage` for savings demo data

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

Install the following before running the project:

- Node.js 20 or newer
- npm

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open the local URL shown in the terminal. Vite usually uses:

```text
http://localhost:5173
```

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

Income, expense, and category records are saved through the backend API. During development, Vite proxies `/api` to `http://127.0.0.1:3000`. Start the backend and its MySQL database before signing in. From the backend folder, `npm.cmd run dev:full` starts both apps.

Savings goals are a local demo stored under `moneywise:savings:<userId>`. Older `financeData` records are left untouched and are not uploaded to the backend.

Copy `.env.example` to `.env.local` only if you need different API settings. For a deployed static frontend, set `VITE_API_BASE_URL` to the backend's full API URL and configure `FRONTEND_ORIGIN` on the backend. The development proxy is not included in a production build.

## Notes

- The app requires the MoneyWise backend and MySQL.
- Income, expenses, and categories belong to the signed-in account. Savings demo data stays in the current browser.
- The dashboard, reports, income, expense, and savings pages all read and update shared finance state through `FinanceContext`.
